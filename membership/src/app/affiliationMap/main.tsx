import { Button } from "react-bootstrap";
import { AppTable, Panels, Panel, ShowDetailButton, TableColumnSelector } from "@802tools/common";

import { affiliationMapSelectors, affiliationMapActions } from "@/store/affiliationMap";
import { refresh } from "../members/loader";

import { AffiliationMapDetail } from "./detail";
import { tableColumns, defaultTablesConfig } from "./tableColumns";
import { useAffiliationMapLayout } from "../../hooks/affiliationMapLayout";

export function AffiliationMapMain() {
	const { isNarrow, showDetail, toggleShowDetail, panels, widths, setWidths } = useAffiliationMapLayout();

	return (
		<>
			<div className="d-flex w-100 align-items-center gap-2 p-2">
				<div className="d-flex gap-2 ms-auto">
					<TableColumnSelector
						columns={tableColumns}
						selectors={affiliationMapSelectors}
						actions={affiliationMapActions}
					/>
					<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
				</div>
				<div className="d-flex gap-2 ms-auto">
					<Button variant="outline-primary" className="bi-arrow-repeat" title="Refresh" onClick={refresh} />
				</div>
			</div>
			<Panels widths={widths} setWidths={setWidths}>
				<Panel key="list" isVisible={panels.includes("list")}>
					<AppTable
						defaultTablesConfig={defaultTablesConfig}
						columns={tableColumns}
						estimatedRowHeight={32}
						measureRowHeight
						selectors={affiliationMapSelectors}
						actions={affiliationMapActions}
					/>
				</Panel>
				<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
					<AffiliationMapDetail />
				</Panel>
			</Panels>
		</>
	);
}
