import { useState } from "react";
import { Button, Spinner } from "react-bootstrap";

import { useAppDispatch } from "@/store/hooks";
import { Ballot } from "@/store/ballots";
import { exportVoters } from "@/store/voters";

export function VotersExport({ ballot, disabled }: { ballot?: Ballot; disabled?: boolean }) {
	const [busy, setBusy] = useState(false);
	const dispatch = useAppDispatch();

	async function handleExport() {
		if (!ballot) return;
		setBusy(true);
		try {
			await dispatch(exportVoters(ballot.id));
		} finally {
			setBusy(false);
		}
	}

	return (
		<Button
			variant="outline-secondary"
			aria-label="Export voters"
			title="Export voters"
			disabled={!ballot || disabled || busy}
			onClick={handleExport}
		>
			{busy ? <Spinner size="sm" className="me-1" /> : <i className="bi-download me-1" />}
			<span className="button-label-responsive">Export</span>
		</Button>
	);
}
