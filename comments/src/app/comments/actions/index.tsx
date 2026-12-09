import { useEffect } from "react";
import { Button, ButtonGroup, Dropdown, DropdownButton, Spinner, SplitButton } from "react-bootstrap";

import CommentsImport from "./CommentsImport";
import CommentsExport from "./CommentsExport";
import CommentsCopy from "./CommentsCopy";

import { useAppSelector } from "@/store/hooks";
import { selectCommentsState, selectCommentsAccess, AccessLevel } from "@/store/comments";
import { selectIsOnline } from "@/store/offline";
import { useCommentsLayout, type Layout, layoutOptions } from "@/hooks/commentsLayout";

import ProjectBallotSelector from "@/components/ProjectBallotSelector";
import { CommentsListColumnSelector } from "../list";
import { refresh } from "../loader";

export function CommentsActions() {
	const isOnline = useAppSelector(selectIsOnline);
	const access = useAppSelector(selectCommentsAccess);
	const { loading } = useAppSelector(selectCommentsState);
	const { panels, toLayout } = useCommentsLayout();
	const isSplit = panels.length > 1;
	const toggleSplit = () => toLayout(isSplit ? ["list"] : ["list", "detail"]);

	// If the comment list is not present, don't render actions
	if (!panels.includes("list")) return null;

	return (
		<div className="d-flex w-100 justify-content-between align-items-center">
			<ProjectBallotSelector />

			<div className="d-flex align-items-center gap-2">
				<CommentsListColumnSelector />
				<Button
					variant="outline-secondary"
					title={isSplit ? "Hide detail" : "Show detail"}
					aria-label={isSplit ? "Hide detail" : "Show detail"}
					aria-pressed={isSplit}
					active={isSplit}
					onClick={toggleSplit}
				>
					<i className="bi-book me-1" />
					{"Detail"}
				</Button>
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
					disabled={!isOnline}
					onClick={refresh}
				/>
			</div>
		</div>
	);
}
