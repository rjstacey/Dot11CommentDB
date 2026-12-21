import { createAction, EntityId, Action } from "@reduxjs/toolkit";
import {
	fetcher,
	setError,
	createAppTableDataSlice,
	getAppTableDataSelectors,
	FieldType,
	Fields
} from "@802tools/common";

import type { RootState, AppThunk } from ".";
import { updateBallotsLocal } from "./ballots";
import { Voter, VoterCreate, VoterChange, votersResponseSchema, votersSchema } from "@802tools/schemas/voters";

export type { Voter, VoterCreate, VoterChange };

export const voterExcusedOptions = [
	{ value: false, label: "No" },
	{ value: true, label: "Yes" }
];

const voterStatus = ["Voter", "ExOfficio"] as const;

export const voterStatusOptions = voterStatus.map((s) => ({
	value: s,
	label: s
}));

export const fields: Fields = {
	SAPIN: { label: "SA PIN", type: FieldType.NUMERIC },
	Email: { label: "Email" },
	Name: { label: "Name" },
	Status: { label: "Status", options: voterStatusOptions },
	Excused: { label: "Excused", options: voterExcusedOptions }
};

const initialState = {
	ballotId: null as number | null,
	lastLoad: null as string | null
};
const sortComparer = (v1: Voter, v2: Voter) => v1.SAPIN - v2.SAPIN;
const dataSet = "voters";
const slice = createAppTableDataSlice({
	name: dataSet,
	fields,
	sortComparer,
	initialState,
	reducers: {},
	extraReducers: (builder, dataAdapter) => {
		builder
			.addMatcher(
				(action: Action) => action.type === getPending.toString(),
				(state, action: ReturnType<typeof getPending>) => {
					const { ballotId } = action.payload;
					if (ballotId !== state.ballotId) {
						dataAdapter.removeAll(state);
						state.valid = false;
						state.ballotId = ballotId;
					}
					state.lastLoad = new Date().toISOString();
				}
			)
			.addMatcher(
				(action: Action) => action.type === clearVoters.toString(),
				(state) => {
					dataAdapter.removeAll(state);
					state.valid = false;
					state.ballotId = null;
				}
			);
	}
});

export default slice;

/* Slice actions */
export const votersActions = slice.actions;

const { getSuccess, getFailure, removeMany, setMany, setSelected, setUiProperties } = slice.actions;
export { setSelected, setUiProperties };

// Overload getPending() with one that sets ballotId
const getPending = createAction<{ ballotId: number }>(dataSet + "/getPending");
export const clearVoters = createAction(dataSet + "/clear");

/* Selectors */
export const selectVotersState = (state: RootState) => state[dataSet];
const selectVotersAge = (state: RootState) => {
	const lastLoad = selectVotersState(state).lastLoad;
	if (!lastLoad) return NaN;
	return new Date().valueOf() - new Date(lastLoad).valueOf();
};
export const selectVotersBallotId = (state: RootState) => selectVotersState(state).ballotId;

export const votersSelectors = getAppTableDataSelectors(selectVotersState);
export const { selectUiProperties } = votersSelectors;

/* Thunk actions */
const baseUrl = "/api/voters";

const AGE_STALE = 60 * 60 * 1000; // 1 hour
let loading = false;
let loadingPromise: Promise<void>;
export const loadVoters =
	(ballotId: number, force = false): AppThunk =>
	(dispatch, getState) => {
		const state = getState();
		const currentBallotId = selectVotersState(state).ballotId;
		if (currentBallotId === ballotId) {
			if (loading) return loadingPromise;
			const age = selectVotersAge(state);
			if (!force && age && age < AGE_STALE) return Promise.resolve();
		}
		dispatch(getPending({ ballotId }));
		const url = `${baseUrl}/${ballotId}`;
		loading = true;
		loadingPromise = fetcher
			.get(url)
			.then((response: unknown) => {
				if (selectVotersBallotId(getState()) !== ballotId) return;
				const voters = votersSchema.parse(response);
				dispatch(getSuccess(voters));
			})
			.catch((error: unknown) => {
				if (selectVotersBallotId(getState()) !== ballotId) return;
				dispatch(getFailure());
				dispatch(setError("GET " + url, error));
			})
			.finally(() => {
				loading = false;
			});
		return loadingPromise;
	};

export const deleteVoters =
	(ids: EntityId[]): AppThunk =>
	async (dispatch, getState) => {
		const ballotId = selectVotersBallotId(getState());
		const url = `${baseUrl}/${ballotId}`;
		dispatch(removeMany(ids));
		try {
			await fetcher.delete(url, ids);
		} catch (error) {
			dispatch(setError("DELETE " + url, error));
		}
	};

export const votersFromSpreadsheet =
	(ballotId: number, file: File): AppThunk =>
	async (dispatch) => {
		dispatch(getPending({ ballotId }));
		const url = `${baseUrl}/${ballotId}/upload`;
		try {
			const response = await fetcher.postFile(url, file);
			const { voters, ballots } = votersResponseSchema.parse(response);
			dispatch(getSuccess(voters));
			if (ballots) dispatch(updateBallotsLocal(ballots));
		} catch (error) {
			dispatch(getFailure());
			dispatch(setError("POST " + url, error));
		}
	};

export const votersFromMembersSnapshot =
	(ballotId: number, date: string): AppThunk =>
	async (dispatch) => {
		dispatch(getPending({ ballotId }));
		const url = `${baseUrl}/${ballotId}/membersSnapshot`;
		try {
			const response = await fetcher.post(url, { date });
			const { voters, ballots } = votersResponseSchema.parse(response);
			dispatch(getSuccess(voters));
			if (ballots) dispatch(updateBallotsLocal(ballots));
		} catch (error) {
			dispatch(getFailure());
			dispatch(setError("POST " + url, error));
		}
	};

export const addVoter =
	(voterIn: VoterCreate): AppThunk<Voter | undefined> =>
	async (dispatch, getState) => {
		const ballotId = selectVotersBallotId(getState());
		const url = `${baseUrl}/${ballotId}`;
		let voter: Voter | undefined;
		try {
			const response = await fetcher.post(url, [voterIn]);
			const { voters, ballots } = votersResponseSchema.parse(response);
			dispatch(setMany(voters));
			voter = voters[0];
			if (ballots) dispatch(updateBallotsLocal(ballots));
		} catch (error) {
			dispatch(setError("POST " + url, error));
		}
		return voter;
	};

export const updateVoter =
	(id: string, changes: Partial<Voter>): AppThunk =>
	async (dispatch, getState) => {
		const ballotId = selectVotersBallotId(getState());
		const url = `${baseUrl}/${ballotId}`;
		try {
			const response = await fetcher.patch(url, [{ id, changes }]);
			const { voters } = votersResponseSchema.parse(response);
			dispatch(setMany(voters));
		} catch (error) {
			dispatch(setError("PATCH " + url, error));
		}
	};

export const exportVoters =
	(ballotId: number): AppThunk =>
	async (dispatch) => {
		const url = `${baseUrl}/${ballotId}/export`;
		try {
			await fetcher.getFile(url);
		} catch (error) {
			dispatch(setError("GET " + url, error));
		}
	};
