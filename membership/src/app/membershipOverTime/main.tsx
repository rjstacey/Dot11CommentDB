import { Button } from "react-bootstrap";
import { AppTable, Panels, Panel, ShowDetailButton, TableColumnSelector } from "@802tools/common";

import { membershipOverTimeSelectors, membershipOverTimeActions } from "@/store/membershipOverTime";
import { refresh } from "./loader";

import { MembershipOverTimeDetail } from "./detail";
import { MembershipOverTimeUpload } from "./upload";
import { MembershipOverTimeExport } from "./export";
import { tableColumns, defaultTablesConfig } from "./tableColumns";
import { useMembershipOverTimeLayout } from "../../hooks/membershipOverTimeLayout";

export function MembershipOverTimeMain() {
	const { isNarrow, showDetail, toggleShowDetail, panels, widths, setWidths } = useMembershipOverTimeLayout();

	return (
		<>
			<div className="d-flex w-100 align-items-center m-3">
				<div className="d-flex gap-2 ms-auto">
					<TableColumnSelector
						columns={tableColumns}
						selectors={membershipOverTimeSelectors}
						actions={membershipOverTimeActions}
					/>
					<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
				</div>
				<div className="d-flex gap-2 ms-auto">
					<MembershipOverTimeUpload />
					<MembershipOverTimeExport />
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
						selectors={membershipOverTimeSelectors}
						actions={membershipOverTimeActions}
					/>
				</Panel>
				<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
					<MembershipOverTimeDetail />
				</Panel>
			</Panels>
		</>
	);
}
