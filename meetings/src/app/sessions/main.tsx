import { AppTable, Panels, Panel } from "@802tools/common";
import { sessionsSelectors, sessionsActions } from "@/store/sessions";
import { usePanelsLayout } from "@/hooks/usePanelsLayout";
import { SessionsDetails } from "./details";
import { tableColumns, defaultTablesConfig } from "./tableColumns";

export function SessionsMain() {
	const { panels, widths, setWidths } = usePanelsLayout({
		selectUiProperties: sessionsSelectors.selectUiProperties,
		setUiProperties: sessionsActions.setUiProperties
	});

	return (
		<Panels widths={widths} setWidths={setWidths}>
			<Panel key="list" isVisible={panels.includes("list")}>
				<AppTable
					defaultTablesConfig={defaultTablesConfig}
					columns={tableColumns}
					estimatedRowHeight={48}
					selectors={sessionsSelectors}
					actions={sessionsActions}
				/>
			</Panel>
			<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
				<SessionsDetails />
			</Panel>
		</Panels>
	);
}
