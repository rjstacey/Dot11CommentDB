import { Button } from "react-bootstrap";
import { AppTable, Panels, Panel, ShowDetailButton, TableColumnSelector } from "@802tools/common";

import { membershipOverTimeSelectors, membershipOverTimeActions } from "@/store/membershipOverTime";
import { useMembershipOverTimeLayout } from "@/hooks/membershipOverTimeLayout";

import { refresh } from "./loader";
import { tableColumns, defaultTablesConfig } from "./tableColumns";
import { MembershipOverTimeDetail } from "./detail";
import { MembershipOverTimeUpload } from "./upload";
import { MembershipOverTimeExport } from "./export";

export function MembershipOverTimeMain() {
	const { isNarrow, showDetail, toggleShowDetail, panels, widths, setWidths } = useMembershipOverTimeLayout();

	return (
		<>
			<div className="d-flex flex-wrap align-items-center w-100 p-2">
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
					<Button
						variant="outline-secondary"
						className="bi-arrow-repeat"
						title="Refresh"
						aria-label="Refresh"
						onClick={refresh}
					/>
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
