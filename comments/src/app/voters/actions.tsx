import { Button } from "react-bootstrap";
import { TableColumnSelector } from "@802tools/common";

import { useAppSelector } from "@/store/hooks";
import { selectIsOnline } from "@/store/offline";
import { Ballot, BallotType, selectBallot, getBallotLabel } from "@/store/ballots";
import { selectVotersState, selectVotersBallotId, votersActions, votersSelectors } from "@/store/voters";
import { useVotersLayout } from "@/hooks/votersLayout";

import { refresh } from "./loader";
import { VotersImport } from "./VotersImport";
import { VotersExport } from "./VotersExport";
import { BallotSelectNav } from "@/components/BallotSelectNav";
import { ShowDetailButton } from "@/components/ShowDetailButton";

import { tableColumns } from "./tableColumns";

function BallotInfo({ ballot }: { ballot: Ballot | undefined }) {
	const descr =
		ballot?.Type === BallotType.WG ? `${getBallotLabel(ballot)} on ${ballot.Document}` : "This is not a WG ballot";

	return (
		<div className="d-flex flex-column">
			<span>Voting poll formed with WG initial ballot</span>
			<span>{descr}</span>
		</div>
	);
}

export function VotersActions() {
	const isOnline = useAppSelector(selectIsOnline);
	const votersBallotId = useAppSelector(selectVotersBallotId);
	const b = useAppSelector((state) => (votersBallotId ? selectBallot(state, votersBallotId) : undefined));
	const isWgBallot = b?.Type === BallotType.WG;
	const { loading } = useAppSelector(selectVotersState);
	const { isNarrow, showDetail, toggleShowDetail } = useVotersLayout();

	return (
		<div className="d-flex w-100 justify-content-between align-items-center gap-2 m-2">
			<div className="d-flex align-items-center gap-2">
				<BallotSelectNav />
			</div>
			{isWgBallot && (
				<div className="d-flex justify-content-end gap-2">
					<TableColumnSelector columns={tableColumns} selectors={votersSelectors} actions={votersActions} />
					<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
				</div>
			)}
			<BallotInfo ballot={b} />
			<div className="d-flex justify-content-end align-items-center gap-2">
				<VotersImport ballot={b} />
				<VotersExport ballot={b} disabled={!isWgBallot || !isOnline} />
				<Button
					variant="outline-secondary"
					className="bi-arrow-repeat"
					name="refresh"
					title="Refresh"
					aria-label="Refresh"
					onClick={refresh}
					disabled={loading || !isOnline}
				/>
			</div>
		</div>
	);
}
