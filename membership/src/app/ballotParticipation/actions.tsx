import { Button } from "react-bootstrap";
import { displayDateRange, ShowDetailButton, TableColumnSelector } from "@802tools/common";

import { useAppSelector } from "@/store/hooks";
import {
	selectBallotEntities,
	ballotParticipationSelectors,
	ballotParticipationActions,
	selectSyncedBallotSeriesEntities,
	selectBallotSeriesIds
} from "@/store/ballotParticipation";

import { BulkStatusUpdate } from "../sessionParticipation/BulkStatusUpdate";
import { useTableColumns } from "./tableColumns";
import { refresh } from "./loader";
import { useBallotParticipationLayout } from "@/hooks/ballotParticipationLayout";

function BallotSeriesSummary() {
	const ballotSeriesIds = useAppSelector(selectBallotSeriesIds);
	const ballotSeriesEntities = useAppSelector(selectSyncedBallotSeriesEntities);
	const ballotEntities = useAppSelector(selectBallotEntities);

	return ballotSeriesIds.map((id) => {
		const ballotSeries = ballotSeriesEntities[id]!;
		const ballotNamesStr = ballotSeries.ballotNames.join(", ");
		const project = ballotEntities[id]!.Project;
		return (
			<div key={id} className="d-flex flex-column" style={{ maxWidth: 300 }}>
				<div>{project}</div>
				<div className="text-nowrap">{displayDateRange(ballotSeries.start, ballotSeries.end)}</div>
				<div className="text-truncate">{ballotNamesStr}</div>
			</div>
		);
	});
}

export function BallotParticipationActions() {
	const [tableColumns] = useTableColumns();
	const { isNarrow, showDetail, toggleShowDetail } = useBallotParticipationLayout();
	return (
		<div className="d-flex flex-wrap align-items-center gap-2 w-100 p-2">
			<div className="d-flex align-items-center gap-2 overflow-auto">
				<BallotSeriesSummary />
			</div>
			<div className="d-flex align-items-center gap-2 ms-auto">
				<TableColumnSelector
					columns={tableColumns}
					selectors={ballotParticipationSelectors}
					actions={ballotParticipationActions}
				/>
				<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
			</div>
			<div className="d-flex align-items-center gap-2 ms-auto">
				<BulkStatusUpdate isSession={false} />
				<Button
					variant="outline-secondary"
					className="bi-arrow-repeat"
					title="Refresh"
					aria-label="refresh"
					onClick={refresh}
				/>
			</div>
		</div>
	);
}
