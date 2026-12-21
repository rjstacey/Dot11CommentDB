import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router";
import { createSelector } from "@reduxjs/toolkit";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
	getEncodedBallotLabel,
	setCurrentBallotId,
	setCurrentGroupId,
	selectBallotIds,
	selectBallotEntities,
	selectChooseFromActiveGroups,
	selectCurrentGroupId,
	selectCurrentBallot,
	getBallotLabel,
	getStage,
	BallotType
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

/* Generate ballot list for current project or all ballots if current project not set */
export const selectBallotOptions = createSelector(
	selectBallotIds,
	selectBallotEntities,
	selectCurrentGroupId,
	(ids, entities, groupId) => {
		let ballots = ids.map((id) => entities[id]!);
		if (groupId) {
			ballots = ballots.filter((b) => b.groupId === groupId);
		}
		return ballots.map((b) => {
			let label = b.Type === BallotType.SA ? `SA ${getStage(b)}` : getBallotLabel(b);
			label += ` on ${b.Project}/${b.Document}`;
			return { value: b.id, label };
		});
	}
);

/* Generate group list from the ballots */
export const selectGroupOptions = createSelector(
	selectBallotIds,
	selectBallotEntities,
	selectGroupEntities,
	selectChooseFromActiveGroups,
	(ballotIds, ballotEntities, groupEntities, chooseFromActiveGroups) => {
		const options: GroupOption[] = [];
		for (const id of ballotIds) {
			const ballot = ballotEntities[id]!;
			const group = groupEntities[ballot.groupId];
			if (group) {
				if (chooseFromActiveGroups && !group.status) continue;
				if (options.find((o) => o.groupId === ballot.groupId)) continue;
				const label = renderGroupName(group, groupEntities);
				options.push({
					groupId: ballot.groupId,
					label
				});
			}
		}
		return options.sort((o1, o2) => o1.label.localeCompare(o2.label));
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
			const ballotId = ballot ? getEncodedBallotLabel(ballot) : "";
			const search = new URLSearchParams(location.search);
			search.delete("cid");
			navigate({ pathname: ballotId, search: search.toString() });
		},
		[navigate]
	);

	const onBallotChange = useCallback(
		async (value: number | null) => {
			const ballot = await dispatch(setCurrentBallotId(value));
			const ballotId = ballot ? getEncodedBallotLabel(ballot) : "";
			const search = new URLSearchParams(location.search);
			search.delete("cid");
			navigate({ pathname: ballotId, search: search.toString() });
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
