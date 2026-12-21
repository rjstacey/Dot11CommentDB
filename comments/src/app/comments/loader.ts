import type { LoaderFunction, LoaderFunctionArgs } from "react-router";
import isEqual from "lodash.isequal";
import { store } from "@/store";
import { selectIsOnline } from "@/store/offline";
import { selectGroup, AccessLevel } from "@/store/groups";
import { loadBallots, selectBallotByLabel, setCurrentBallotId, selectCurrentBallotId } from "@/store/ballots";
import { clearComments, loadComments, selectCommentsState, setSelected } from "@/store/comments";
import { selectCommentsLayout, setCommentsLayout } from "@/hooks/commentsLayout";

export function refresh() {
	const { dispatch, getState } = store;
	const ballotId = selectCurrentBallotId(getState());
	dispatch(ballotId ? loadComments(ballotId, true) : clearComments());
}

export const indexLoader: LoaderFunction = async () => {
	store.dispatch(clearComments());
};

export const ballotLabelLoader = async ({ params }: LoaderFunctionArgs): Promise<number> => {
	const { groupName, ballotLabel } = params;
	if (!groupName) throw new Error("Route error: groupName not set");
	if (!ballotLabel) throw new Error("Route error: ballotLabel not set");

	const { dispatch, getState } = store;
	const isOnline = selectIsOnline(getState());

	if (isOnline) await dispatch(loadBallots(groupName));

	const ballot = selectBallotByLabel(getState(), ballotLabel);
	dispatch(setCurrentBallotId(ballot ? ballot.id : null));
	if (ballot) {
		const group = selectGroup(getState(), ballot.groupId!);
		if (!group) throw new Error(`Group for ${ballotLabel} not found`);
		const access = group.permissions.comments || AccessLevel.none;
		if (access < AccessLevel.ro) throw new Error("You do not have permission to view this data");

		if (isOnline) dispatch(loadComments(ballot.id));
		return ballot.id;
	} else {
		dispatch(clearComments());
		throw new Error(`Ballot ${ballotLabel} not found`);
	}
};

export const commentsLoader: LoaderFunction = async (args) => {
	const ballotId = await ballotLabelLoader(args);

	const { dispatch, getState } = store;

	const url = new URL(args.request.url);
	const layout = url.searchParams.get("layout");
	if (selectCommentsLayout(getState()) !== layout) {
		dispatch(setCommentsLayout(layout));
	}

	const cids = url.searchParams.getAll("cid");
	dispatch(loadComments(ballotId)).then(() => {
		const { ids, entities, selected } = selectCommentsState(getState());
		const newSelected: string[] = [];
		for (const id of ids) {
			const entity = entities[id]!;
			if (cids.includes(entity.CID)) newSelected.push(id as string);
		}
		if (!isEqual(selected, newSelected)) dispatch(setSelected(newSelected));
	});
};
