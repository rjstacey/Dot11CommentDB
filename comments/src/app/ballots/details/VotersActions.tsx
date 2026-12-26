import { useState } from "react";
import { Link } from "react-router";
import { Row, Col, Form, DropdownButton } from "react-bootstrap";
import { VotersImportForm } from "../../voters/VotersImport";
import { useAppSelector } from "@/store/hooks";
import { getBallotLabel, selectBallotsWorkingGroup, type Ballot, BallotType } from "@/store/ballots";

function VotersImportButton({ ballot }: { ballot: Ballot }) {
	const [show, setShow] = useState(false);
	return (
		<DropdownButton
			variant="light"
			title={ballot.Voters ? "Replace voter pool" : "Create voter pool"}
			onToggle={() => setShow(!show)}
			show={show}
		>
			<VotersImportForm
				key={"voters-import-form-" + show} // Re-initialize with open
				ballot={ballot}
				close={() => setShow(false)}
			/>
		</DropdownButton>
	);
}

function VotersActions({ ballot, readOnly }: { ballot: Ballot; readOnly?: boolean }) {
	const workingGroupName = encodeURIComponent(useAppSelector(selectBallotsWorkingGroup)!.name);
	const ballotLabel = encodeURIComponent(getBallotLabel(ballot));
	const path = `/${workingGroupName}/voters/${ballotLabel}`;

	if (ballot.Type !== BallotType.WG) return null;

	return (
		<>
			<Row className="align-items-center mb-2">
				<Form.Label as={Col} xs="auto">
					Voters:
				</Form.Label>
				<Col xs="auto" className="mb-2">
					<Link to={path}>{ballot.Voters}</Link>
				</Col>
				{!readOnly && (
					<Col xs={12} className="d-flex flex-row flex-wrap justify-content-start gap-2">
						<VotersImportButton ballot={ballot} />
					</Col>
				)}
			</Row>
		</>
	);
}

export default VotersActions;
