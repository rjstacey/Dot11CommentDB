import { Container, Row, Col, Button, ToggleButton, Form } from "react-bootstrap";
import { MULTIPLE, isMultiple } from "@802tools/common";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
	setUiProperties,
	selectCommentsState,
	CommentResolution,
	AccessLevel,
	getCommentStatus
} from "@/store/comments";
import { useCommentsEdit } from "@/hooks/commentsEdit";

import { ShowAccess } from "@/components/ShowAccess";
import { FullscreenButton } from "../../FullscreenButton";
import { ShowPDFButton } from "../../ShowPDFButton";
import { ShowHistoryButton } from "../ShowHistoryButton";
import { CommentBasics } from "./CommentBasics";
import { CommentDiscussion } from "./CommentDiscussion";
import ResolutionEdit from "./ResolutionEdit";
import { EditingNotesRowCollapsable } from "./EditingNotes";
import { RoleSelect } from "./RoleSelect";

function renderCommentsStatus(commentResolutions: CommentResolution[]) {
	let status: string | typeof MULTIPLE = "";
	commentResolutions.forEach((c) => {
		const s = getCommentStatus(c);
		if (!status) status = s;
		else if (status !== s) status = MULTIPLE;
	});
	if (isMultiple(status)) return <span style={{ fontStyle: "italic" }}>(Multiple)</span>;
	else return status;
}

function CidAndStatusRow({ commentResolutions }: { commentResolutions: CommentResolution[] }) {
	const cids = commentResolutions.map((c) => c.CID /*getCID(c)*/);
	const cidsStr = cids.join(", ");
	const cidsLabel = cids.length > 1 ? "CIDs:" : "CID:";
	return (
		<Row className="align-items-center mt-2 mb-2">
			<Col xs="auto">
				<Form.Label as="span">{cidsLabel}</Form.Label>
			</Col>
			<Col>
				<div>{cidsStr}</div>
			</Col>
			<Col xs="auto">{renderCommentsStatus(commentResolutions)}</Col>
		</Row>
	);
}

const Placeholder = (props: React.ComponentProps<"span">) => (
	<div className="details-panel-placeholder">
		<span {...props} />
	</div>
);

export function CommentEditDetail({
	showHistory,
	setShowHistory
}: {
	showHistory: boolean;
	setShowHistory: (show: boolean) => void;
}) {
	const dispatch = useAppDispatch();

	const editMode: boolean | undefined = useAppSelector(selectCommentsState).ui.editMode;
	const setEditMode = (editMode: boolean) => dispatch(setUiProperties({ editMode }));
	const readOnly = !editMode;

	const {
		state,
		commentsAccess,
		resolutionsAccess,
		onChangeComments,
		onDeleteComments,
		onChangeResolutions,
		onAddResolutions,
		onDeleteResolutions
	} = useCommentsEdit(readOnly);

	const actionElements: React.ReactElement[] = [];
	if (commentsAccess >= AccessLevel.admin) {
		actionElements.push(
			<Button
				key="delete-comments"
				variant="outline-danger"
				title="Delete selected comments"
				aria-label="Delete selected comments"
				disabled={state.action !== "update" || !editMode}
				onClick={onDeleteComments}
			>
				<span className="position-relative d-inline-block" aria-hidden="true">
					<i className="bi-chat-left-dots" />
					<i
						className="bi-trash position-absolute"
						style={{
							fontSize: "0.8em",
							right: "-0.6em",
							bottom: "-0.4em",
							backgroundColor: "var(--bs-btn-bg)"
						}}
					/>
				</span>
			</Button>
		);
	}
	if (commentsAccess >= AccessLevel.rw) {
		actionElements.push(
			<ShowHistoryButton key="show-history" showHistory={showHistory} setShowHistory={setShowHistory} />
		);
	}

	let content: React.ReactNode;
	if (state.action === null) {
		content = <Placeholder>{state.message}</Placeholder>;
	} else {
		content = (
			<>
				<CidAndStatusRow commentResolutions={state.commentResolutions} />
				<CommentBasics
					comment={state.commentsEdited}
					updateComment={onChangeComments}
					readOnly={readOnly || commentsAccess < AccessLevel.rw}
				/>
				<CommentDiscussion
					comment={state.commentsEdited}
					updateComment={onChangeComments}
					readOnly={readOnly || commentsAccess < AccessLevel.rw}
				/>
				<ResolutionEdit
					resolution={state.resolutionsEdited}
					updateResolution={onChangeResolutions}
					readOnly={readOnly || resolutionsAccess < AccessLevel.rw}
					commentsAccess={commentsAccess}
					onAddResolutions={onAddResolutions}
					onDeleteResolutions={onDeleteResolutions}
				/>
				<EditingNotesRowCollapsable
					resolution={state.resolutionsEdited}
					updateResolution={onChangeResolutions}
					readOnly={readOnly || commentsAccess < AccessLevel.rw}
				/>
			</>
		);
	}

	return (
		<>
			<div className="d-flex align-items-center justify-content-between">
				<div className="d-flex align-items-center gap-2">
					<RoleSelect />
					{(commentsAccess >= AccessLevel.rw || resolutionsAccess >= AccessLevel.rw) && (
						<ToggleButton
							id="toggle-edit-mode"
							type="checkbox"
							variant="outline-primary"
							title="Edit mode"
							disabled={state.action !== "update"}
							value="1"
							checked={editMode}
							onChange={(e) => setEditMode(e.target.checked)}
						>
							<i className="bi-pencil me-1" />
							<span className="visually-hidden">Edit mode</span>
							<span className="button-label-responsive" aria-hidden="true">
								Edit
							</span>
						</ToggleButton>
					)}
					{commentsAccess >= AccessLevel.admin && (
						<Button
							key="delete-comments"
							variant="outline-danger"
							title="Delete selected comments"
							aria-label="Delete selected comments"
							disabled={state.action !== "update" || !editMode}
							onClick={onDeleteComments}
						>
							<span className="position-relative d-inline-block" aria-hidden="true">
								<i className="bi-chat-left-dots" />
								<i
									className="bi-trash position-absolute"
									style={{
										fontSize: "0.8em",
										right: "-0.6em",
										bottom: "-0.4em",
										backgroundColor: "var(--bs-btn-bg)"
									}}
								/>
							</span>
						</Button>
					)}
				</div>
				<div className="d-flex align-items-center gap-2">
					<ShowHistoryButton key="show-history" showHistory={showHistory} setShowHistory={setShowHistory} />
					<ShowPDFButton />
					<FullscreenButton />
				</div>
			</div>
			<div className="main">
				<Container className="flex-grow-1 overflow-auto">{content}</Container>
				<ShowAccess access={[commentsAccess, resolutionsAccess]} />
			</div>
		</>
	);
}
