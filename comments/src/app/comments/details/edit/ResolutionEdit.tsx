import { Button, Collapse, Form } from "react-bootstrap";
import { Multiple } from "@802tools/common";
import {
	selectCommentsState,
	setUiProperties,
	type Resolution,
	type ResolutionChange,
	AccessLevel
} from "@/store/comments";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

import { ResolutionAssigneeSubmissionRow } from "./ResolutionAssigneeRow";
import { ResolutionRow } from "./ResolutionRow";
import { ResolutionApprovalRow } from "./ResolutionApprovalRow";

export type ResolutionEditable = Required<Omit<ResolutionChange, "ResolutionID">>;

function ResolutionActions({
	onAddResolutions,
	onDeleteResolutions,
	disabled
}: {
	onAddResolutions: () => void;
	onDeleteResolutions: () => void;
	disabled?: boolean;
}) {
	return (
		<>
			<Button
				key="create-resolution"
				variant="outline-success"
				title="Create alternate resolution"
				aria-label="Create alternate resolution"
				disabled={disabled}
				onClick={(e) => {
					e.stopPropagation();
					onAddResolutions();
				}}
			>
				<span className="position-relative d-inline-block" aria-hidden="true">
					<i className="bi-card-text" />
					<i
						className="bi-plus-lg position-absolute"
						style={{
							fontSize: "0.8em",
							right: "-0.6em",
							bottom: "-0.4em"
						}}
					/>
				</span>
			</Button>
			<Button
				key="delete-resolutions"
				variant="outline-danger"
				title="Delete selected resolutions"
				aria-label="Delete selected resolutions"
				disabled={disabled}
				onClick={(e) => {
					e.stopPropagation();
					onDeleteResolutions();
				}}
			>
				<span className="position-relative d-inline-block" aria-hidden="true">
					<i className="bi-card-text" />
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
		</>
	);
}

export function ResolutionEdit({
	resolution,
	updateResolution,
	readOnly,
	commentsAccess,
	onAddResolutions,
	onDeleteResolutions
}: {
	resolution: Multiple<ResolutionEditable>;
	updateResolution: (changes: Partial<Resolution>) => void;
	readOnly?: boolean;
	commentsAccess: number;
	onAddResolutions: () => void;
	onDeleteResolutions: () => void;
}) {
	const dispatch = useAppDispatch();
	const showResolution: boolean | undefined = useAppSelector(selectCommentsState).ui.showResolution;
	const key = "resolution";
	const toggleShowResolution = () => dispatch(setUiProperties({ showResolution: !showResolution }));

	const actions =
		commentsAccess >= AccessLevel.rw ? (
			<ResolutionActions
				onAddResolutions={onAddResolutions}
				onDeleteResolutions={onDeleteResolutions}
				disabled={readOnly}
			/>
		) : null;

	return (
		<div className="mb-2">
			<div className="d-flex align-items-center justify-content-between w-100 mb-2">
				<Button
					variant="link"
					className="d-flex align-items-center justify-content-between w-100 p-0 text-decoration-none"
					onClick={toggleShowResolution}
					aria-controls={key}
					aria-expanded={Boolean(showResolution)}
				>
					<Form.Label as="h4" className="section-header mb-0">
						<i className={showResolution ? "bi-chevron-down" : "bi-chevron-right"} aria-hidden="true" />
						{"Resolution"}
					</Form.Label>
				</Button>
				<div className="d-flex align-items-center gap-2">{actions}</div>
			</div>
			<Collapse in={Boolean(showResolution)}>
				<div id={key}>
					<ResolutionAssigneeSubmissionRow
						resolution={resolution}
						updateResolution={updateResolution}
						readOnly={readOnly}
					/>
					<ResolutionRow resolution={resolution} updateResolution={updateResolution} readOnly={readOnly} />
					<ResolutionApprovalRow
						resolution={resolution}
						updateResolution={updateResolution}
						readOnly={readOnly || commentsAccess <= AccessLevel.ro}
					/>
				</div>
			</Collapse>
		</div>
	);
}

export default ResolutionEdit;
