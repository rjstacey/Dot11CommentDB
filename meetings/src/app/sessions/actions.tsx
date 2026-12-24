import { Button } from "react-bootstrap";
import { ShowDetailButton, TableColumnSelector } from "@802tools/common";
import { sessionsSelectors, sessionsActions } from "@/store/sessions";
import { usePanelsLayout } from "@/hooks/usePanelsLayout";

import { tableColumns, quickSelect } from "./tableColumns";
import { refresh } from "./loader";

export function SessionsActions() {
	const { isNarrow, showDetail, toggleShowDetail } = usePanelsLayout({
		selectUiProperties: sessionsSelectors.selectUiProperties,
		setUiProperties: sessionsActions.setUiProperties
	});

	return (
		<div className="d-flex flex-wrap align-content-center gap-2 w-100 p-2">
			<div className="d-flex align-items-center gap-2 ms-auto">
				<TableColumnSelector
					columns={tableColumns}
					quickSelect={quickSelect}
					selectors={sessionsSelectors}
					actions={sessionsActions}
				/>
				<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
			</div>
			<div className="d-flex align-items-center gap-2 ms-auto">
				<Button
					variant="outline-secondary"
					className="bi-arrow-repeat"
					title="Refresh"
					aria-label="Refresh"
					onClick={refresh}
				/>
			</div>
		</div>
	);
}
