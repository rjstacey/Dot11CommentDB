import { useState } from "react";
import { Form, Row, Col, Button, Spinner, Dropdown, Alert } from "react-bootstrap";
import { useSessionAttendanceEdit } from "@/hooks/sessionAttendanceEdit";
import { useAppSelector } from "@/store/hooks";
import {
	selectImatAttendanceSummarySelectedSyncedIds,
	selectImatAttendanceSummarySyncedIds
} from "@/store/imatAttendanceSummary";

function UpdateForm({ close }: { close: () => void }) {
	const [selectedOnly, setSelectedOnly] = useState(false);
	const [importAttendance, setImportAttendance] = useState(true);
	const [importNew, setImportNew] = useState(true);
	const [importUpdates, setImportUpdates] = useState(true);
	const [busy, setBusy] = useState(false);
	const selected = useAppSelector(selectImatAttendanceSummarySelectedSyncedIds) as number[];
	const ids = useAppSelector(selectImatAttendanceSummarySyncedIds) as number[];

	const { state, submit } = useSessionAttendanceEdit(selectedOnly ? selected : ids, false);

	async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
		e.preventDefault();
		setBusy(true);
		await submit(importNew, importUpdates, importAttendance);
		setBusy(false);
		close();
	}

	let numAdds = 0;
	if (state.action === "addOne") numAdds = 1;
	else if (state.action === "updateMany") numAdds = state.memberAdds.length;

	let numUpdates = 0;
	if (state.action === "updateOne") numUpdates = 1;
	else if (state.action === "updateMany") numUpdates = state.memberUpdates.length;

	return (
		<Form onSubmit={handleSubmit} className="ps-4 p-3" style={{ width: 300 }}>
			<Alert variant="info">Bulk attendance update</Alert>
			<Form.Group as={Row} className="mb-3">
				<Form.Check
					checked={selectedOnly}
					onChange={() => setSelectedOnly(!selectedOnly)}
					label="Selected entries only"
				/>
			</Form.Group>
			<Form.Group as={Row} className="mb-3">
				<Form.Check
					checked={importAttendance}
					onChange={() => setImportAttendance(!importAttendance)}
					label="Update session attendance"
				/>
			</Form.Group>
			<Form.Group as={Row} className="mb-3">
				<Form.Check checked={importNew} onChange={() => setImportNew(!importNew)} label="Add new members" />
				<Form.Text>{`${numAdds} new members`}</Form.Text>
			</Form.Group>
			<Form.Group as={Row} className="mb-3">
				<Form.Check
					checked={importUpdates}
					onChange={() => setImportUpdates(!importUpdates)}
					label="Update member details"
				/>
				<Form.Text>{`${numUpdates} members`}</Form.Text>
			</Form.Group>
			<Row>
				<Col className="d-flex justify-content-end">
					<Button type="submit" disabled={busy}>
						<Spinner size="sm" hidden={!busy} className="me-2" />
						<span>Submit</span>
					</Button>
				</Col>
			</Row>
		</Form>
	);
}

export function Updates() {
	const [show, setShow] = useState(false);
	return (
		<Dropdown show={show} onToggle={() => setShow(!show)}>
			<Dropdown.Toggle variant="outline-secondary" title="Update" className="bi-pencil">
				<span className="d-none-narrow">{" Update"}</span>
			</Dropdown.Toggle>
			<Dropdown.Menu>
				<UpdateForm close={() => setShow(false)} />
			</Dropdown.Menu>
		</Dropdown>
	);
}
