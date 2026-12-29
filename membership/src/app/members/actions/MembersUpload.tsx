import { useState } from "react";
import { Dropdown, Form, Button, Row, Col, Spinner, Alert } from "react-bootstrap";

import { useAppDispatch } from "@/store/hooks";
import { uploadMembers, MembersUploadFormat } from "@/store/members";

const uploadFormats: Record<MembersUploadFormat, { title: string; label: string }> = {
	roster: { title: "Import members from MyProject roster", label: "Members from MyProject roster" },
	members: { title: "Import members (replaces existing)", label: "Members from Access database" },
	sapins: { title: "Import member SAPINs (replaces existing)", label: "Member SAPINs from Access database" },
	emails: {
		title: "Import member email addresses (replaces existing)",
		label: "Member email addresses from Access database"
	},
	history: { title: "Import member history (replaces existing)", label: "Member history from Access database" }
};

function MembersUploadForm({ close }: { close: () => void }) {
	const dispatch = useAppDispatch();
	const [file, setFile] = useState<File | null>(null);
	const [format, setFormat] = useState<MembersUploadFormat>("roster");
	const [busy, setBusy] = useState(false);

	async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
		e.preventDefault();
		if (!file) return;
		setBusy(true);
		await dispatch(uploadMembers(format, file));
		setBusy(false);
		close();
	}

	const changeFormat = (e: React.ChangeEvent<HTMLInputElement>) => setFormat(e.target.value as MembersUploadFormat);

	return (
		<Form noValidate onSubmit={handleSubmit} className="p-3">
			<Alert variant="info">Import members</Alert>
			<Form.Group as={Row} className="mb-3">
				<Col sm={12}>
					{Object.entries(uploadFormats).map(([key, { title, label }]) => (
						<Form.Check
							key={key}
							type="radio"
							title={title}
							value={key}
							checked={format === key}
							onChange={changeFormat}
							label={label}
						/>
					))}
				</Col>
			</Form.Group>
			<Form.Group as={Row} controlId="fileInput" className="mb-3">
				<Form.Label column xs="auto">
					Spreadsheet:
				</Form.Label>
				<Col sm={12}>
					<Form.Control
						type="file"
						accept=".csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							setFile(e.target.files ? e.target.files[0] : null)
						}
						required
						isInvalid={!file}
					/>
					<Form.Control.Feedback type="invalid">Select spreadsheet file</Form.Control.Feedback>
				</Col>
			</Form.Group>
			<Form.Group as={Row} controlId="submit" className="mb-3">
				<Col className="d-flex justify-content-end">
					<Button type="submit">
						{busy && <Spinner animation="border" size="sm" />}
						<span>Upload</span>
					</Button>
				</Col>
			</Form.Group>
		</Form>
	);
}

export function MembersUpload() {
	const [show, setShow] = useState(false);
	return (
		<Dropdown align="end" show={show} onToggle={() => setShow(!show)}>
			<Dropdown.Toggle variant="outline-secondary" className="bi-person-up">
				<span className="d-none-narrow">{" Import Members"}</span>
			</Dropdown.Toggle>
			<Dropdown.Menu style={{ minWidth: "400px" }}>
				<MembersUploadForm close={() => setShow(false)} />
			</Dropdown.Menu>
		</Dropdown>
	);
}
