import { AppTable, ShowFilters } from "@802tools/common";
import { Panels, Panel } from "@/components/panels";
import { fields, votersSelectors, votersActions } from "@/store/voters";
import { useVotersLayout } from "@/hooks/votersLayout";

import { tableColumns, defaultTablesConfig } from "./tableColumns";
import { VotersDetail } from "./detail";

export function VotersMain() {
	const { panels, widths, setWidths } = useVotersLayout();

	return (
		<>
			{panels.includes("list") && (
				<ShowFilters fields={fields} selectors={votersSelectors} actions={votersActions} />
			)}

			<Panels widths={widths} setWidths={setWidths}>
				<Panel key="list" isVisible={panels.includes("list")}>
					<AppTable
						columns={tableColumns}
						estimatedRowHeight={36}
						selectors={votersSelectors}
						actions={votersActions}
						defaultTablesConfig={defaultTablesConfig}
					/>
				</Panel>
				<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
					<VotersDetail />
				</Panel>
			</Panels>
		</>
	);
}
