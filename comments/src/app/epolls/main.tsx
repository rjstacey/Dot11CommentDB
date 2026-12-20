import { AppTable } from "@802tools/common";
import { Panels, Panel } from "@/components/panels";

import { epollsSelectors, epollsActions } from "@/store/epolls";
import { useEpollsLayout } from "@/hooks/epollsLayout";

import { tableColumns, defaultTablesConfig } from "./tableColumns";
import { EpollsDetail } from "./detail";

export function EpollsMain() {
	const { panels, widths, setWidths } = useEpollsLayout();

	return (
		<div className="table-container" style={{ alignItems: "unset" }}>
			<Panels widths={widths} setWidths={setWidths}>
				<Panel key="list" isVisible={panels.includes("list")}>
					<AppTable
						columns={tableColumns}
						estimatedRowHeight={64}
						selectors={epollsSelectors}
						actions={epollsActions}
						defaultTablesConfig={defaultTablesConfig}
					/>
				</Panel>
				<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
					<EpollsDetail />
				</Panel>
			</Panels>
		</div>
	);
}
