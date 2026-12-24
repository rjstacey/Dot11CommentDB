import { useState } from "react";
import { Form, Button, Row, Col, Dropdown, Alert } from "react-bootstrap";

import { useAppDispatch } from "@/store/hooks";
import { exportAttendees } from "@/store/attendanceSummaries";

function ExportAttendeesListForm({ groupName, sessionNumber }: { groupName: string; sessionNumber: number }) {
	const dispatch = useAppDispatch();
	const [format, setFormat] = useState<"dvl" | "minutes">("minutes");

	function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
		e.preventDefault();
		dispatch(exportAttendees(groupName, sessionNumber, format));
	}

	return (
		<Form onSubmit={handleSubmit} className="p-3" style={{ minWidth: 400 }}>
			<Alert variant="info">Export attendance list</Alert>
			<Row className="mb-3">
				<Col>
					<Form.Check
						type="radio"
						id="minutes"
						name="format"
						value="minutes"
						checked={format === "minutes"}
						onChange={() => setFormat("minutes")}
						label="WG minutes"
					/>
					<Form.Text>Exports a list of attendees for this session, as required for WG minutes</Form.Text>
				</Col>
			</Row>
			<Row className="mb-3">
				<Col>
					<Form.Check
						type="radio"
						id="dvl"
						name="format"
						value="dvl"
						checked={format === "dvl"}
						onChange={() => setFormat("dvl")}
						label="DirectVoteLive"
					/>
					<Form.Text>
						Exports a list of voters registered for this session that can be uploaded to DVL
					</Form.Text>
				</Col>
			</Row>
			<Row>
				<Col className="d-flex justify-content-end">
					<Button type="submit">Export</Button>
				</Col>
			</Row>
		</Form>
	);
}

export function ExportAttendeesList(props: React.ComponentProps<typeof ExportAttendeesListForm>) {
	return (
		<Dropdown>
			<Dropdown.Toggle variant="outline-secondary" title="Export attendees" className="bi-download">
				<span className="d-none-narrow">{" Export attendees"}</span>
			</Dropdown.Toggle>
			<Dropdown.Menu>
				<ExportAttendeesListForm {...props} />
			</Dropdown.Menu>
		</Dropdown>
	);
}
