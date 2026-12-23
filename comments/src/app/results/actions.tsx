import { Button } from "react-bootstrap";
import { TableColumnSelector } from "@802tools/common";

import { ResultsSummary } from "./ResultsSummary";
import { ResultsExport } from "./ResultsExport";
import { BallotSelectNav } from "@/components/BallotSelectNav";
import { ShowDetailButton } from "@/components/ShowDetailButton";

import { useAppSelector } from "@/store/hooks";
import { resultsSelectors, resultsActions } from "@/store/results";
import { useResultsLayout } from "@/hooks/resultsLayout";
import { selectIsOnline } from "@/store/offline";

import { refresh } from "./loader";
import { tableColumns } from "./tableColumns";

export function ResultsActions() {
	const isOnline = useAppSelector(selectIsOnline);

	const { isNarrow, showDetail, toggleShowDetail } = useResultsLayout();

	return (
		<div className="d-flex w-100 flex-wrap justify-content-between align-items-center gap-2 p-2">
			<div className="d-flex align-items-center gap-2">
				<BallotSelectNav />
			</div>
			<div className="d-flex align-items-center gap-2">
				<TableColumnSelector columns={tableColumns} selectors={resultsSelectors} actions={resultsActions} />
				<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
			</div>
			<div className="d-flex justify-content-end align-items-center gap-2">
				<ResultsSummary />
				<ResultsExport />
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
