import { createAction, Action, createSelector } from "@reduxjs/toolkit";

import {
	fetcher,
	setError,
	createAppTableDataSlice,
	getAppTableDataSelectors,
	FieldType,
	Fields
} from "@802tools/common";

import type { RootState, AppThunk } from ".";
import { updateBallotsLocal, selectBallotEntities, selectBallot, getBallotLabel } from "./ballots";
import { selectGroupPermissions, AccessLevel } from "./groups";
import { Result, ResultUpdate, ResultChange, getResultsResponseSchema } from "@802tools/schemas/results";

export type { Result, ResultUpdate, ResultChange };
export { AccessLevel };

export const fields: Fields = {
	SAPIN: { label: "SA PIN", type: FieldType.NUMERIC },
	Name: { label: "Name" },
	Affiliation: { label: "Affiliation" },
	Email: { label: "Email" },
	Status: { label: "Status" },
	vote: { label: "Vote" },
	lastSAPIN: { label: "SA PIN Used" },
	BallotName: { label: "Last Ballot" },
	commentCount: { label: "Comments", type: FieldType.NUMERIC },
	totalCommentCount: { label: "Total Comments", type: FieldType.NUMERIC },
	notes: { label: "Notes" }
};

/* Create slice */
const initialState = {
	ballotId: null as number | null,
	lastLoad: null as string | null
};
const dataSet = "results";
const slice = createAppTableDataSlice({
	name: dataSet,
	fields,
	initialState,
	selectId: (entity: Result) => entity.id,
	reducers: {},
	extraReducers: (builder, dataAdapter) => {
		builder
			.addMatcher(
				(action: Action) => action.type === getPending.toString(),
				(state, action: ReturnType<typeof getPending>) => {
					const { ballotId } = action.payload;
					if (ballotId !== state.ballotId) {
						state.ballotId = ballotId;
						state.valid = false;
						dataAdapter.removeAll(state);
					}
					state.lastLoad = new Date().toISOString();
				}
			)
			.addMatcher(
				(action: Action) => action.type === clearResults.toString(),
				(state) => {
					state.ballotId = null;
					state.valid = false;
					dataAdapter.removeAll(state);
				}
			);
	}
});

export default slice;

/* Slice actions */
export const resultsActions = slice.actions;

const {
	getSuccess,
	getFailure,
	setMany,
	removeMany,
	setTableColumnsShown,
	setSelected: setSelectedResults,
	setUiProperties
} = slice.actions;

export { setSelectedResults, setTableColumnsShown, setUiProperties };

// Overload getPending() with one that sets groupName
const getPending = createAction<{ ballotId: number | null }>(dataSet + "/getPending");
export const clearResults = createAction(dataSet + "/clear");

/* Selectors */
export const selectResultsState = (state: RootState) => state[dataSet];
const selectResultsAge = (state: RootState) => {
	const lastLoad = selectResultsState(state).lastLoad;
	if (!lastLoad) return NaN;
	return new Date().valueOf() - new Date(lastLoad).valueOf();
};
export const selectResultsIds = (state: RootState) => selectResultsState(state).ids;
export const selectResultsEntities = (state: RootState) => selectResultsState(state).entities;
export const selectResultsBallotId = (state: RootState) => selectResultsState(state).ballotId;

export type ResultExtended = Result & {
	BallotName: string | null;
};

export const selectResultExtendedEntities = createSelector(
	selectResultsIds,
	selectResultsEntities,
	selectResultsBallotId,
	selectBallotEntities,
	(ids, entities, ballotId, ballotEntities) => {
		const newEntities: Record<string, ResultExtended> = {};
		for (const id of ids) {
			const entity = entities[id]!;
			let BallotName: string | null = null;
			if (entity.lastBallotId && entity.lastBallotId !== ballotId) {
				const ballot = ballotEntities[entity.lastBallotId];
				BallotName = ballot ? getBallotLabel(ballot) : "??";
			}
			const lastSAPIN = entity.lastSAPIN === entity.SAPIN ? undefined : entity.lastSAPIN;
			newEntities[id] = {
				...entity,
				lastSAPIN,
				BallotName
			};
		}
		return newEntities;
	}
);

export const selectResultsAccess = (state: RootState) => {
	const { ballotId } = selectResultsState(state);
	const ballot = ballotId ? selectBallot(state, ballotId) : undefined;
	return (ballot?.groupId && selectGroupPermissions(state, ballot.groupId).results) || AccessLevel.none;
};

export const resultsSelectors = getAppTableDataSelectors(selectResultsState, {
	selectEntities: selectResultExtendedEntities
});

export const { selectUiProperties } = resultsSelectors;

/* Thunk actions */
const baseUrl = "/api/results";

const AGE_STALE = 60 * 60 * 1000; // 1 hour
let loadingPromise: Promise<void> | undefined;
export const loadResults =
	(ballotId: number, force = false): AppThunk =>
	(dispatch, getState) => {
		const state = getState();
		const currentBallotId = selectResultsState(state).ballotId;
		if (currentBallotId === ballotId) {
			if (loadingPromise) return loadingPromise;
			const age = selectResultsAge(state);
			if (!force && age && age < AGE_STALE) return Promise.resolve();
		}
		dispatch(getPending({ ballotId }));
		const url = `${baseUrl}/${ballotId}`;
		loadingPromise = fetcher
			.get(url)
			.then((response: unknown) => {
				if (selectResultsBallotId(getState()) !== ballotId) return;
				const { ballots, results } = getResultsResponseSchema.parse(response);
				dispatch(getSuccess(results));
				dispatch(updateBallotsLocal(ballots));
			})
			.catch((error: unknown) => {
				if (selectResultsBallotId(getState()) !== ballotId) return;
				dispatch(getFailure());
				dispatch(setError("GET " + url, error));
			})
			.finally(() => {
				loadingPromise = undefined;
			});
		return loadingPromise;
	};

export const exportResults =
	(ballotId: number, forSeries?: boolean): AppThunk =>
	async (dispatch) => {
		const url = `${baseUrl}/${ballotId}/export`;
		try {
			await fetcher.getFile(url, {
				forSeries
			});
		} catch (error) {
			dispatch(setError("GET " + url, error));
		}
	};

export const updateResults =
	(ballotId: number, updates: ResultUpdate[]): AppThunk =>
	async (dispatch) => {
		const url = `${baseUrl}/${ballotId}`;
		try {
			const response = await fetcher.patch(url, updates);
			const { ballots, results } = getResultsResponseSchema.parse(response);
			dispatch(setMany(results));
			dispatch(updateBallotsLocal(ballots));
		} catch (error) {
			dispatch(setError("PATCH " + url, error));
		}
	};

export const deleteResults =
	(ballotId: number): AppThunk =>
	async (dispatch, getState) => {
		const url = `${baseUrl}/${ballotId}`;
		try {
			await fetcher.delete(url);
		} catch (error) {
			dispatch(setError("DELETE " + url, error));
			return;
		}
		dispatch(updateBallotsLocal([{ id: ballotId, Results: undefined }]));
		if (selectResultsBallotId(getState()) === ballotId) dispatch(clearResults());
	};

export const importResults =
	(ballotId: number): AppThunk =>
	async (dispatch, getState) => {
		const url = `${baseUrl}/${ballotId}/import`;
		try {
			const response = await fetcher.post(url);
			const { ballots, results } = getResultsResponseSchema.parse(response);
			dispatch(updateBallotsLocal(ballots));
			if (selectResultsBallotId(getState()) === ballotId) dispatch(getSuccess(results));
		} catch (error) {
			dispatch(setError("POST " + url, error));
			return;
		}
	};

export const uploadResults =
	(ballotId: number, file: File): AppThunk =>
	async (dispatch, getState) => {
		const url = `${baseUrl}/${ballotId}/upload`;
		try {
			const response = await fetcher.postFile(url, file);
			const { ballots, results } = getResultsResponseSchema.parse(response);
			dispatch(updateBallotsLocal(ballots));
			if (selectResultsBallotId(getState()) === ballotId) dispatch(getSuccess(results));
		} catch (error) {
			dispatch(setError("POST " + url, error));
		}
	};

export const deleteResultsMany =
	(ids: string[]): AppThunk =>
	async (dispatch, getState) => {
		const ballotId = selectResultsBallotId(getState());
		const url = `${baseUrl}/${ballotId}`;
		dispatch(removeMany(ids));
		try {
			await fetcher.delete(url, ids);
		} catch (error) {
			dispatch(setError("DELETE " + url, error));
		}
	};
