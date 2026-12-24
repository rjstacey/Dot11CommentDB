import { useState } from "react";
import { Form, Row, Col, Button, Spinner, Dropdown } from "react-bootstrap";
import { useAppDispatch } from "@/store/hooks";
import { loadSessionRegistration } from "@/store/sessionRegistration";

function ImportRegistrationForm({
	groupName,
	sessionNumber,
	close
}: {
	groupName: string;
	sessionNumber: number;
	close: () => void;
}) {
	const dispatch = useAppDispatch();
	const [busy, setBusy] = useState(false);
	const [file, setFile] = useState<File | null>(null);

	async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
		e.preventDefault();
		setBusy(true);
		await dispatch(loadSessionRegistration(groupName, sessionNumber, file!));
		setBusy(false);
		close();
	}

	return (
		<Form noValidate onSubmit={handleSubmit} className="ps-4 p-3" style={{ width: 350 }}>
			<Form.Group as={Row} className="w-100 mb-3">
				<Form.Control
					type="file"
					accept=".csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
					onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] || null)}
					isInvalid={!file}
				/>
				<Form.Control.Feedback type="invalid">Select spreadsheet file</Form.Control.Feedback>
			</Form.Group>
			<Row>
				<Col className="d-flex justify-content-end">
					<Button type="submit" disabled={!file || busy}>
						<Spinner size="sm" hidden={!busy} className="me-2" />
						<span>Upload</span>
					</Button>
				</Col>
			</Row>
		</Form>
	);
}

export function ImportRegistration({ groupName, sessionNumber }: { groupName: string; sessionNumber: number }) {
	const [show, setShow] = useState(false);
	return (
		<Dropdown show={show} onToggle={() => setShow(!show)}>
			<Dropdown.Toggle variant="outline-secondary" title="Import registration" aria-label="Import registration">
				<span className="d-none-narrow">{" Import"}</span>
			</Dropdown.Toggle>
			<Dropdown.Menu>
				<ImportRegistrationForm
					groupName={groupName}
					sessionNumber={sessionNumber}
					close={() => setShow(false)}
				/>
			</Dropdown.Menu>
		</Dropdown>
	);
}
