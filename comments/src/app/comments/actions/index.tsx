import { Button, Spinner } from "react-bootstrap";

import CommentsImport from "./CommentsImport";
import CommentsExport from "./CommentsExport";
import CommentsCopy from "./CommentsCopy";

import { useAppSelector } from "@/store/hooks";
import { selectCommentsState, selectCommentsAccess, AccessLevel } from "@/store/comments";
import { selectIsOnline } from "@/store/offline";
import { useCommentsLayout } from "@/hooks/commentsLayout";

import { BallotSelectNav } from "@/components/BallotSelectNav";
import { CommentsListColumnSelector } from "../list";
import { refresh } from "../loader";
import { ShowDetailButton } from "./ShowDetailButton";

export function CommentsActions() {
	const isOnline = useAppSelector(selectIsOnline);
	const access = useAppSelector(selectCommentsAccess);
	const { loading } = useAppSelector(selectCommentsState);
	const { panels } = useCommentsLayout();

	// If the comment list is not present, don't render actions
	if (!panels.includes("list")) return null;

	return (
		<div className="d-flex w-100 flex-wrap justify-content-between align-items-center gap-2 p-2">
			<BallotSelectNav />

			<div className="d-flex align-items-center gap-2">
				<CommentsListColumnSelector />
				<ShowDetailButton />
			</div>

			<div className="d-flex align-items-center gap-2">
				<Spinner hidden={!loading} />

				{access >= AccessLevel.rw && (
					<>
						<CommentsImport disabled={!isOnline} />
						<CommentsExport disabled={!isOnline} />
					</>
				)}
				<CommentsCopy />
				<Button
					variant="outline-secondary"
					className="bi-arrow-repeat"
					title="Refresh"
					aria-label="Refresh"
					disabled={!isOnline}
					onClick={refresh}
				/>
			</div>
		</div>
	);
}
