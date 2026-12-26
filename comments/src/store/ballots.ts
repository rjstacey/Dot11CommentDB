import { createAction, createSelector } from "@reduxjs/toolkit";
import type { Action, PayloadAction, EntityId } from "@reduxjs/toolkit";

import {
	fetcher,
	setError,
	displayDate,
	createAppTableDataSlice,
	FieldType,
	getAppTableDataSelectors,
	selectUser
} from "@802tools/common";

import type { RootState, AppThunk } from ".";
import { selectGroupEntities, selectTopLevelGroupByName, AccessLevel } from "./groups";

import {
	Ballot,
	ballotsSchema,
	BallotUpdate,
	BallotChange,
	BallotCreate,
	BallotType,
	getBallotLabel
} from "@802tools/schemas/ballots";

export type { Ballot, BallotUpdate, BallotChange, BallotCreate };
export { AccessLevel, BallotType, getBallotLabel };

export type SyncedBallot = Ballot & {
	GroupName: string;
	GroupActive: boolean;
};

export const BallotTypeLabels: Record<BallotType, string> = {
	[BallotType.CC]: "CC",
	[BallotType.WG]: "LB",
	[BallotType.SA]: "SA"
};

export const BallotTypeOptions = Object.entries(BallotTypeLabels).map(([key, value]) => ({
	value: Number(key),
	label: value
}));

export const renderBallotType = (type: BallotType) => BallotTypeLabels[type] || "Unknown";

export const fields = {
	GroupName: { label: "Group" },
	GroupActive: { label: "Active" },
	Project: { label: "Project" },
	Type: {
		label: "Type",
		type: FieldType.NUMERIC,
		options: BallotTypeOptions,
		dataRenderer: renderBallotType
	},
	number: { label: "Number", type: FieldType.NUMERIC },
	BallotID: { label: "ID" },
	stage: { label: "Stage", dataRenderer: getStage, type: FieldType.NUMERIC },
	IsComplete: { label: "Final", type: FieldType.NUMERIC },
	Document: { label: "Document" },
	Topic: { label: "Topic" },
	EpollNum: { label: "ePoll", type: FieldType.NUMERIC },
	Start: { label: "Start", dataRenderer: displayDate, type: FieldType.DATE },
	End: { label: "End", dataRenderer: displayDate, type: FieldType.DATE },
	Results: { label: "Results", dontFilter: true, dontSort: true },
	Comments: { label: "Comments", dontFilter: true, dontSort: true },
	PrevBallotID: { label: "Prev ballot" }
};

export function getStage(ballot: Ballot) {
	return ballot.stage === 0 ? "Initial" : `Recirc ${ballot.stage}`;
}

export const getEncodedBallotLabel = (ballot: Ballot) => encodeURIComponent(getBallotLabel(ballot));

export function getField(entity: SyncedBallot, dataKey: string) {
	if (dataKey === "Stage") {
		if (entity.Type === BallotType.SA || entity.Type === BallotType.WG) {
			return entity.stage === 0 ? "Initial" : `Recirc ${entity.stage}`;
		}
		return "";
	}
	if (dataKey === "BallotID") {
		return getBallotLabel(entity);
	}
	if (dataKey === "GroupActive") {
		return entity.GroupActive ? "Yes" : "No";
	}
	return entity[dataKey as keyof SyncedBallot];
}

type ExtraState = {
	groupName: string | null;
	lastLoad: string | null;
	currentGroupId: string | null;
	currentBallotId: number | null;
	byGroup?: boolean;
	includeInactiveGroups?: boolean;
};

const initialState: ExtraState = {
	groupName: null,
	lastLoad: null,
	currentGroupId: null,
	currentBallotId: null,
	byGroup: false,
	includeInactiveGroups: false
};

const sortComparer = (b1: Ballot, b2: Ballot) => {
	if (b1.Project === b2.Project) return (b1.Start || "").localeCompare(b2.Start || "");
	return (b1.Project || "").localeCompare(b2.Project || "");
};
const dataSet = "ballots";
const slice = createAppTableDataSlice({
	name: dataSet,
	fields,
	sortComparer,
	initialState,
	reducers: {
		setCurrentGroupId(state, action: PayloadAction<string | null>) {
			const groupId = action.payload;
			state.currentBallotId = null;
			state.currentGroupId = groupId;
		},
		setCurrentBallotId(state, action: PayloadAction<number | null>) {
			const id = action.payload;
			const { entities } = state;
			const ballot = id ? entities[id] : undefined;
			const groupId = ballot?.groupId || null;
			state.currentBallotId = ballot ? ballot.id : null;
			state.currentGroupId = groupId;
		},
		setByGroup(state, action: PayloadAction<boolean>) {
			state.byGroup = action.payload;
		},
		setIncludeInactiveGroups(state, action: PayloadAction<boolean>) {
			state.includeInactiveGroups = action.payload;
		}
	},
	extraReducers: (builder, dataAdapter) => {
		builder
			.addMatcher(
				(action: Action) => action.type === getPending.toString(),
				(state, action: ReturnType<typeof getPending>) => {
					const { groupName } = action.payload;
					if (groupName !== state.groupName) {
						state.groupName = groupName;
						state.lastLoad = null;
						state.valid = false;
						dataAdapter.removeAll(state);
					}
				}
			)
			.addMatcher(
				(action: Action) => action.type === dataSet + "/getSuccess",
				(state) => {
					state.lastLoad = new Date().toISOString();
					const { entities, currentBallotId: id } = state;
					const ballot = id ? entities[id] : undefined;
					state.currentBallotId = ballot?.id ?? null;
					state.currentGroupId = ballot?.groupId ?? null;
				}
			)
			.addMatcher(
				(action: Action) => action.type === clearBallots.toString(),
				(state) => {
					dataAdapter.removeAll(state);
					state.valid = false;
					state.lastLoad = null;
					state.currentBallotId = null;
					state.currentGroupId = null;
				}
			);
	}
});

export default slice;

/* Slice actions */
export const ballotsActions = slice.actions;

const {
	getSuccess,
	getFailure,
	addOne,
	updateMany,
	setOne,
	removeMany,
	setCurrentGroupId: setCurrentGroupIdLocal,
	setCurrentBallotId: setCurrentBallotIdLocal,
	setUiProperties,
	setSelected: setSelectedBallots,
	setByGroup,
	setIncludeInactiveGroups
} = slice.actions;

// Overload getPending() with one that sets groupName
const getPending = createAction<{ groupName: string }>(dataSet + "/getPending");
export const clearBallots = createAction(dataSet + "/clear");

export { setUiProperties, setSelectedBallots, setIncludeInactiveGroups, setByGroup };

/* Selectors */
export const selectBallotsState = (state: RootState) => state[dataSet];
const selectBallotsGroupName = (state: RootState) => selectBallotsState(state).groupName;
const selectBallotsAge = (state: RootState) => {
	const lastLoad = selectBallotsState(state).lastLoad;
	if (!lastLoad) return NaN;
	return new Date().valueOf() - new Date(lastLoad).valueOf();
};
export const selectBallotIds = (state: RootState) => selectBallotsState(state).ids;
export const selectBallotEntities = (state: RootState) => selectBallotsState(state).entities;
export const selectCurrentBallotId = (state: RootState) => selectBallotsState(state).currentBallotId;
export const selectCurrentGroupId = (state: RootState) => selectBallotsState(state).currentGroupId;
export const selectCurrentBallotLabel = (state: RootState) => {
	const { currentBallotId, entities } = selectBallotsState(state);
	if (currentBallotId === null) return;
	const ballot = entities[currentBallotId]!;
	return ballot ? getBallotLabel(ballot) : undefined;
};
export const selectEncodedCurrentBallotLabel = (state: RootState) =>
	encodeURIComponent(selectCurrentBallotLabel(state) ?? "");
export const selectIncludeInactiveGroups = (state: RootState) => selectBallotsState(state).includeInactiveGroups;
export const selectByGroup = (state: RootState) => selectBallotsState(state).byGroup;

export const selectBallots = createSelector(selectBallotIds, selectBallotEntities, (ids, entities) =>
	ids.map((id) => entities[id]!)
);

export const selectBallotByLabel = (state: RootState, ballotLabel: string) => {
	const ballots = selectBallots(state);
	let m = ballotLabel.match(/(CC|LB)(\d+)/);
	if (m) {
		const label = m[1];
		const entry = Object.entries(BallotTypeLabels).find(([, value]) => value === label);
		if (!entry) return;
		const type = Number(entry[0]);
		const n = Number(m[2]);
		return ballots.find((b) => b.Type === type && b.number === n);
	}
	m = ballotLabel.match(/(.+)-(I|R)(\d*)/);
	if (m) {
		const project = m[1];
		let stage = 0;
		if (m[2] === "R") stage = Number(m[3]);
		return ballots.find((b) => b.Type === BallotType.SA && b.Project === project && b.stage === stage);
	}
	m = ballotLabel.match(/\d+/);
	if (m) {
		const id = Number(m[0]);
		return ballots.find((b) => b.id === id);
	}
};

/* Get ballot entities with derived data */
const selectSyncedBallotEntities = createSelector(
	selectBallotIds,
	selectBallotEntities,
	selectGroupEntities,
	(ids, entities, groupEntities) => {
		const syncedEntities: Record<EntityId, SyncedBallot> = {};
		ids.forEach((id) => {
			const ballot = entities[id]!;
			const entity = {
				...ballot,
				GroupName: "Unknown",
				GroupActive: false
			};
			const group = groupEntities[ballot.groupId];
			if (group) {
				entity.GroupName = group.name;
				entity.GroupActive = group.status > 0;
			}
			syncedEntities[id] = entity;
		});
		return syncedEntities;
	}
);

export const selectBallotsWorkingGroup = (state: RootState) => {
	const { groupName } = selectBallotsState(state);
	return groupName ? selectTopLevelGroupByName(state, groupName) : undefined;
};

export const selectBallotsAccess = (state: RootState) => {
	const group = selectBallotsWorkingGroup(state);
	return group?.permissions.ballots || AccessLevel.none;
};

/* Generate list of project options for a given group */
export const selectProjectOptions = createSelector(
	selectBallotIds,
	selectBallotEntities,
	(state: RootState, groupId: string | null) => groupId,
	(ballotIds, ballotEntities, groupId) => {
		const options: { value: string; label: string }[] = [];
		for (const id of ballotIds) {
			const ballot = ballotEntities[id]!;
			if (groupId && ballot.groupId !== groupId) continue;
			if (options.find((o) => o.value === ballot.Project)) continue;
			options.push({
				value: ballot.Project,
				label: ballot.Project
			});
		}
		return options.sort((o1, o2) => o1.label.localeCompare(o2.label));
	}
);

export const selectBallotSeries = createSelector(
	(state: RootState, ballotId: EntityId) => ballotId,
	selectBallotIds,
	selectBallotEntities,
	(ballotId, ids, entities) => {
		function getBallotSeries(ballot: Ballot): Ballot[] {
			const ballotSeries = [ballot];
			for (const id of ids) {
				const ballotNext = entities[id]!;
				if (ballotNext.prev_id === ballot.id) return ballotSeries.concat(getBallotSeries(ballotNext));
			}
			return ballotSeries;
		}
		const ballot = entities[ballotId];
		return ballot ? getBallotSeries(ballot) : undefined;
	}
);

export const selectBallotSeriesId = (state: RootState, ballot: Ballot) => {
	const entities = selectBallotEntities(state);
	let ballotInitial: Ballot = ballot;
	while (ballotInitial.prev_id && entities[ballotInitial.prev_id]) ballotInitial = entities[ballotInitial.prev_id]!;
	return ballotInitial.id;
};

export const selectBallot = (state: RootState, ballotId: number) => selectSyncedBallotEntities(state)[ballotId];

export const selectCurrentBallot = (state: RootState) => {
	const { entities, currentBallotId } = selectBallotsState(state);
	return currentBallotId ? entities[currentBallotId] : undefined;
};

export const selectCurrentBallotSeries = createSelector(
	selectBallotEntities,
	selectCurrentBallotId,
	(entities, currentBallotId) => {
		const ballots: Ballot[] = [];
		let ballot: Ballot | undefined = currentBallotId ? entities[currentBallotId] : undefined;
		while (ballot) {
			ballots.unshift(ballot);
			ballot = ballot.prev_id ? entities[ballot.prev_id] : undefined;
		}
		return ballots;
	}
);

export const ballotsSelectors = getAppTableDataSelectors(selectBallotsState, {
	selectEntities: selectSyncedBallotEntities,
	getField
});
export const { selectUiProperties } = ballotsSelectors;

/* Thunk actions */
export const updateBallotsLocal =
	(ballots: ({ id: number } & Partial<Omit<Ballot, "id">>)[]): AppThunk =>
	async (dispatch) => {
		const updates = ballots.map((ballot) => {
			const { id, ...changes } = ballot;
			return { id, changes };
		});
		dispatch(updateMany(updates));
	};

export const setCurrentGroupId =
	(groupId: string | null): AppThunk<Ballot | undefined> =>
	async (dispatch, getState) => {
		// See if the current ballot matches
		const currentBallot = selectCurrentBallot(getState());
		if (currentBallot && currentBallot.groupId === groupId) return currentBallot;

		// Find newest ballot for this project
		const ballots = selectBallots(getState())
			.filter((b) => b.groupId === groupId)
			.sort((b1, b2) => new Date(b1.End || "").valueOf() - new Date(b2.End || "").valueOf());
		const ballot = ballots[ballots.length - 1];
		dispatch(ballot ? setCurrentBallotIdLocal(ballot.id) : setCurrentGroupIdLocal(groupId));
		return ballot;
	};

export const setCurrentBallotId =
	(ballotId: number | null): AppThunk<Ballot | undefined> =>
	async (dispatch, getState) => {
		dispatch(setCurrentBallotIdLocal(ballotId));
		return selectCurrentBallot(getState());
	};

const AGE_STALE = 60 * 60 * 1000; // 1 hour
let loadingPromise: Promise<void> | undefined = undefined;
export const loadBallots =
	(groupName: string, force = false): AppThunk<void> =>
	async (dispatch, getState) => {
		const state = getState();
		const current = selectBallotsState(state);
		if (groupName === current.groupName) {
			if (loadingPromise) return loadingPromise;
			const age = selectBallotsAge(getState());
			if (!force && age && age < AGE_STALE) return loadingPromise;
		}
		dispatch(getPending({ groupName }));
		const url = `/api/${groupName}/ballots`;
		loadingPromise = fetcher
			.get(url)
			.then((response: unknown) => {
				const ballots = ballotsSchema.parse(response);
				dispatch(getSuccess(ballots));
			})
			.catch((error: unknown) => {
				dispatch(getFailure());
				dispatch(setError("GET " + url, error));
			})
			.finally(() => {
				loadingPromise = undefined;
			});
		return loadingPromise;
	};

export const updateBallots =
	(updates: BallotUpdate[]): AppThunk =>
	async (dispatch, getState) => {
		const groupName = selectBallotsGroupName(getState());
		const url = `/api/${groupName}/ballots`;
		let ballots: Ballot[];
		try {
			const response = await fetcher.patch(url, updates);
			ballots = ballotsSchema.parse(response);
		} catch (error) {
			dispatch(setError("PATCH " + url, error));
			return;
		}
		const [ballot] = ballots;
		dispatch(setOne(ballot));
	};

export const deleteBallots =
	(ids: EntityId[]): AppThunk =>
	async (dispatch, getState) => {
		const groupName = selectBallotsGroupName(getState());
		const url = `/api/${groupName}/ballots`;
		try {
			await fetcher.delete(url, ids);
		} catch (error) {
			dispatch(setError("DELETE " + url, error));
			return;
		}
		dispatch(removeMany(ids));
	};

export const addBallot =
	(ballot: BallotCreate): AppThunk<Ballot | undefined> =>
	async (dispatch, getState) => {
		const groupName = selectBallotsGroupName(getState());
		const url = `/api/${groupName}/ballots`;
		let ballots: Ballot[];
		try {
			const response = await fetcher.post(url, [ballot]);
			ballots = ballotsSchema.parse(response);
			if (ballots.length !== 1) throw new TypeError("Unexpected response");
		} catch (error) {
			dispatch(setError("Unable to add ballot", error));
			return;
		}
		const [updatedBallot] = ballots;
		dispatch(addOne(updatedBallot));
		return updatedBallot;
	};

export const openDraft =
	(ballot: Ballot): AppThunk<File | undefined> =>
	async (dispatch, getState) => {
		let src = ballot.DocLink;
		if (!src) return undefined;
		const fileName = decodeURI(src.match(/[^\\/]+$/)?.[0] || "");
		if (!fileName) throw new Error("Can't get filename from ballot DocLink");

		const opfsRoot = await navigator.storage.getDirectory();
		let opfsFile: FileSystemFileHandle;
		let file: File;
		try {
			opfsFile = await opfsRoot.getFileHandle(fileName);
			file = await opfsFile.getFile();
			if (file.size === 0) {
				throw new Error("too small");
			}
		} catch {
			// File does not exist. See if we can create one.
			opfsFile = await opfsRoot.getFileHandle(fileName, { create: true });
			const path = src.replace("https://grouper.ieee.org/groups/802/11/", "");
			const groupName = selectBallotsGroupName(getState());
			src = `/api/${groupName}/grouper?path=${path}`;

			const response = await fetch(src, {
				headers: {
					Authorization: `Bearer ${selectUser(getState())?.Token}`
				}
			});

			if (!response.ok) throw new Error(`Failed to fetch draft: ${response.statusText}`);
			const writable = await opfsFile.createWritable();
			await response.body?.pipeTo(writable);
			file = await opfsFile.getFile();
		}
		return file;
	};

export const openCurrentDraft = (): AppThunk<File | undefined> => async (dispatch, getState) => {
	const ballot = selectCurrentBallot(getState());
	return ballot ? dispatch(openDraft(ballot)) : undefined;
};
