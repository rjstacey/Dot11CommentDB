import { Button } from "react-bootstrap";
import { TableColumnSelector, SplitPanelButton } from "@802tools/common";

import { ResultsSummary } from "./ResultsSummary";
import { ResultsExport } from "./ResultsExport";
import ProjectBallotSelector from "@/components/ProjectBallotSelector";
import { ShowDetailButton } from "@/components/ShowDetailButton";

import { useAppSelector } from "@/store/hooks";
import { selectResultsBallot_id, resultsSelectors, resultsActions } from "@/store/results";
import { useResultsLayout } from "@/hooks/resultsLayout";
import { selectBallot } from "@/store/ballots";
import { selectIsOnline } from "@/store/offline";

import { refresh } from "./laoder";
import { tableColumns } from "./tableColumns";

export function ResultsActions() {
	const isOnline = useAppSelector(selectIsOnline);

	const resultsBallot_id = useAppSelector(selectResultsBallot_id);
	const resultsBallot = useAppSelector((state) =>
		resultsBallot_id ? selectBallot(state, resultsBallot_id) : undefined
	);
	const { isNarrow, showDetail, toggleShowDetail } = useResultsLayout();

	return (
		<div className="d-flex w-100 justify-content-between align-items-center gap-2 m-2">
			<div className="d-flex align-items-center gap-2">
				<ProjectBallotSelector />
			</div>
			<div className="d-flex align-items-center gap-2">
				<TableColumnSelector columns={tableColumns} selectors={resultsSelectors} actions={resultsActions} />
				<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
			</div>
			<div className="d-flex justify-content-end align-items-center gap-2">
				<ResultsSummary />
				<ResultsExport ballot={resultsBallot} />
				<Button
					variant="outline-secondary"
					className="bi-arrow-repeat"
					title="Refresh"
					aria-label="Refresh"
					disabled={!isOnline}
					onClick={refresh}
				/>
			</div>
		</div>
	);
}
