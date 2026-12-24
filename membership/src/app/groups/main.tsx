import { Button } from "react-bootstrap";
import { AppTable, Panels, Panel, TableColumnSelector, ShowDetailButton } from "@802tools/common";

import { groupsSelectors, groupsActions } from "@/store/groups";
import { useGroupsLayout } from "@/hooks/groupsLayout";

import { tableColumns, defaultTablesConfig } from "./tableColumns";
import { GroupsDetail } from "./detail";
import { refresh } from "./loader";

export function GroupsMain() {
	const { panels, widths, setWidths, isNarrow, showDetail, toggleShowDetail } = useGroupsLayout();

	return (
		<>
			<div className="d-flex w-100 align-items-center p-2">
				<div className="d-flex gap-2 ms-auto">
					<TableColumnSelector columns={tableColumns} selectors={groupsSelectors} actions={groupsActions} />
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
						selectors={groupsSelectors}
						actions={groupsActions}
					/>
				</Panel>
				<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
					<GroupsDetail />
				</Panel>
			</Panels>
		</>
	);
}
