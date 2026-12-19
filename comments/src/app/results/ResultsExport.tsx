import { useState } from "react";
import { Button, Form, Row, Col, Spinner, Dropdown } from "react-bootstrap";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { exportResults } from "@/store/results";
import { getBallotId, Ballot, selectCurrentBallotSeries } from "@/store/ballots";

function ResultsExportForm({ ballots, close }: { ballots: Ballot[]; close: () => void }) {
	const [forSeries, setForSeries] = useState(false);
	const [busy, setBusy] = useState(false);
	const ballot = ballots[ballots.length - 1];
	const ballotLabel = "Ballot " + getBallotId(ballot);
	const ballotSeriesLabel = "Ballot series " + ballots.map(getBallotId).join(", ");

	const dispatch = useAppDispatch();

	async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
		e.preventDefault();
		setBusy(true);
		await dispatch(exportResults(ballot.id, forSeries));
		setBusy(false);
		close();
	}

	return (
		<Form style={{ width: 300 }} title="Export results for:" onSubmit={handleSubmit} className="p-3">
			<Row className="mb-3">
				<Col>Export results for:</Col>
			</Row>
			<Row className="mb-3">
				<Col>
					<Form.Check
						id="for-ballot"
						type="radio"
						checked={!forSeries}
						onChange={() => setForSeries(!forSeries)}
						label={ballotLabel}
					/>
					<Form.Check
						id="for-ballot-series"
						type="radio"
						checked={forSeries}
						onChange={() => setForSeries(!forSeries)}
						label={ballotSeriesLabel}
					/>
				</Col>
			</Row>
			<Row>
				<Col className="d-flex justify-content-end">
					<Button type="submit">
						{busy && <Spinner size="sm" className="me-2" />}
						Export
					</Button>
				</Col>
			</Row>
		</Form>
	);
}

export function ResultsExport({ ballot }: { ballot?: Ballot }) {
	const [show, setShow] = useState(false);
	const ballots = useAppSelector(selectCurrentBallotSeries);

	return (
		<Dropdown show={show} onToggle={() => setShow(!show)}>
			<Dropdown.Toggle
				variant="outline-secondary"
				title="Export results"
				aria-label="Export results"
				disabled={ballots.length === 0}
			>
				<i className="bi-download me-1" />
				<span className="button-label-responsive">{"Export"}</span>
			</Dropdown.Toggle>
			<Dropdown.Menu>
				{ballots.length > 0 && <ResultsExportForm ballots={ballots} close={() => setShow(false)} />}
			</Dropdown.Menu>
		</Dropdown>
	);
}
