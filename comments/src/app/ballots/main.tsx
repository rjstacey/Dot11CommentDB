import { AppTable, ShowFilters } from "@802tools/common";
import { useAppSelector } from "@/store/hooks";
import { fields, selectBallotsAccess, ballotsSelectors, ballotsActions, AccessLevel } from "@/store/ballots";

import { Panels, Panel } from "@/components/panels";
import { BallotsActions } from "./actions";
import { BallotsDetail } from "./details";
import { tableColumns, defaultTablesConfig } from "./tableColumns";
import { useBallotsLayout } from "@/hooks/ballotsLayout";

export function BallotsMain() {
	const access = useAppSelector(selectBallotsAccess);
	const readOnly = access < AccessLevel.admin;
	const { panels, widths, setWidths } = useBallotsLayout();

	return (
		<>
			<BallotsActions />

			{panels.includes("list") && (
				<ShowFilters selectors={ballotsSelectors} actions={ballotsActions} fields={fields} />
			)}

			<Panels widths={widths} setWidths={setWidths}>
				<Panel key="list" isVisible={panels.includes("list")}>
					<AppTable
						defaultTablesConfig={defaultTablesConfig}
						columns={tableColumns}
						estimatedRowHeight={52}
						selectors={ballotsSelectors}
						actions={ballotsActions}
					/>
				</Panel>
				<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
					<BallotsDetail access={access} readOnly={readOnly} />
				</Panel>
			</Panels>
		</>
	);
}
