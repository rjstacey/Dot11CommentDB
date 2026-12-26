import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router";
import { createSelector } from "@reduxjs/toolkit";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
	getBallotLabel,
	setCurrentBallotId,
	setCurrentGroupId,
	selectBallotIds,
	selectBallotEntities,
	selectIncludeInactiveGroups,
	selectCurrentGroupId,
	selectCurrentBallot,
	selectCurrentBallotId,
	getStage,
	BallotType,
	selectByGroup,
	type Ballot
} from "@/store/ballots";
import { selectGroupEntities, type Group } from "@/store/groups";

export type GroupOption = {
	groupId: string;
	label: string;
};

function renderGroupName(group: Group, entities: ReturnType<typeof selectGroupEntities>) {
	let label: string;
	if (group.type === "wg") {
		label = group.name;
	} else {
		const groups = [group];
		let g: Group | undefined = group;
		do {
			g = g.parent_id ? entities[g.parent_id] : undefined;
			if (g && g.type !== "wg") groups.unshift(g);
		} while (g && g.type !== "wg");
		label = groups.map((g) => g.name).join(" / ");
	}

	return label;
}

export function renderBallotLabel(ballot: Ballot) {
	let label = ballot.Type === BallotType.SA ? `SA ${getStage(ballot)}` : getBallotLabel(ballot);
	label += ` on ${ballot.Project}/${ballot.Document}`;
	return label;
}

/** Generate a list of groups that have ballots */
export const selectGroupOptions = createSelector(
	selectBallotIds,
	selectBallotEntities,
	selectGroupEntities,
	selectIncludeInactiveGroups,
	(ballotIds, ballotEntities, groupEntities, includeInactiveGroups) => {
		const groupIdSet = new Set<string>();
		for (const id of ballotIds) {
			const ballot = ballotEntities[id]!;
			groupIdSet.add(ballot.groupId);
		}
		let groups = Array.from(groupIdSet)
			.map((id) => groupEntities[id])
			.filter(Boolean);
		if (!includeInactiveGroups) groups = groups.filter((g) => g.status);
		return groups
			.map((g) => ({
				groupId: g.id,
				label: renderGroupName(g, groupEntities)
			}))
			.sort((o1, o2) => o1.label.localeCompare(o2.label));
	}
);

/* Generate ballot list for current project or all ballots if current project not set */
export const selectBallotOptions = createSelector(
	selectBallotIds,
	selectBallotEntities,
	selectGroupEntities,
	selectCurrentGroupId,
	selectByGroup,
	selectCurrentBallotId,
	(ballotIds, ballotEntities, groupEntities, groupId, byGroup, currentBallotId) => {
		let ballots: Ballot[];
		if (byGroup) {
			ballots = ballotIds.map((id) => ballotEntities[id]!).filter((b) => b.groupId === groupId);
		} else {
			const seriesEntities: Record<number, Ballot[]> = {};
			// For each ballot, build a series of its previous ballots (starting with itself)
			for (const id of ballotIds) {
				const series: Ballot[] = [];
				let ballot: Ballot | undefined = ballotEntities[id];
				while (ballot) {
					series.push(ballot);
					ballot = ballot.prev_id ? ballotEntities[ballot.prev_id] : undefined;
				}
				seriesEntities[Number(id)] = series;
			}
			// Delete series that are part of another series
			for (const id of ballotIds) {
				const series = seriesEntities[Number(id)];
				const prev_id = series ? series[0].prev_id : null;
				if (prev_id && seriesEntities[prev_id]) {
					delete seriesEntities[prev_id];
				}
			}
			// Latest in each series, where the series is not yet complete and group is still active
			ballots = Object.values(seriesEntities)
				.map((series) => series[0])
				.filter((b) => !b.IsComplete && groupEntities[b.groupId]?.status);
		}
		// Make sure current ballot is present
		if (currentBallotId && !ballots.find((b) => b.id === currentBallotId)) {
			const b = ballotEntities[currentBallotId];
			if (b) ballots.unshift(b);
		}
		return ballots
			.map((b) => ({ value: b.id, label: renderBallotLabel(b) }))
			.sort((o1, o2) => o1.label.localeCompare(o2.label));
	}
);

export function useBallotSelectNav() {
	const location = useLocation();
	const navigate = useNavigate();
	const dispatch = useAppDispatch();

	const ballot = useAppSelector(selectCurrentBallot);
	const ballotId = ballot?.id || null;
	let groupId = useAppSelector(selectCurrentGroupId);
	if (ballot && groupId !== ballot.groupId) groupId = ballot.groupId;

	const onGroupChange = useCallback(
		async (groupId: string | null) => {
			const ballot = await dispatch(setCurrentGroupId(groupId));
			const ballotLabel = ballot ? getBallotLabel(ballot) : "";
			const search = new URLSearchParams(location.search);
			search.delete("cid");
			navigate({ pathname: encodeURIComponent(ballotLabel), search: search.toString() });
		},
		[navigate]
	);

	const onBallotChange = useCallback(
		async (value: number | null) => {
			const ballot = await dispatch(setCurrentBallotId(value));
			const ballotLabel = ballot ? getBallotLabel(ballot) : "";
			const search = new URLSearchParams(location.search);
			search.delete("cid");
			navigate({ pathname: encodeURIComponent(ballotLabel), search: search.toString() });
		},
		[navigate]
	);

	return {
		onGroupChange,
		onBallotChange,
		ballotId,
		groupId
	};
}
