import { AppTable, Panels, Panel, RowGetterProps } from "@802tools/common";
import { getField, webexMeetingsSelectors, webexMeetingsActions, SyncedWebexMeeting } from "@/store/webexMeetings";

import { WebexMeetingDetails } from "./details";

import { tableColumns, defaultTablesConfig } from "./tableColumns";
import { usePanelsLayout } from "@/hooks/usePanelsLayout";

/*
 * Don't display date and time if it is the same as previous line
 */
function webexMeetingsRowGetter({ rowIndex, ids, entities }: RowGetterProps<SyncedWebexMeeting>) {
	const webexMeeting = entities[ids[rowIndex]]!;
	let b = {
		...webexMeeting,
		dayDate: getField(webexMeeting, "dayDate"),
		timeRange: getField(webexMeeting, "timeRange")
	};
	if (rowIndex > 0) {
		const b_prev = entities[ids[rowIndex - 1]]!;
		if (b.dayDate === getField(b_prev, "dayDate")) {
			b = { ...b, dayDate: "" };
			if (b.timeRange === getField(b_prev, "timeRange")) b = { ...b, timeRange: "" };
		}
	}
	return b;
}

export function WebexMeetingsMain() {
	const { panels, widths, setWidths } = usePanelsLayout({
		selectUiProperties: webexMeetingsSelectors.selectUiProperties,
		setUiProperties: webexMeetingsActions.setUiProperties
	});

	return (
		<>
			<Panels widths={widths} setWidths={setWidths}>
				<Panel key="list" isVisible={panels.includes("list")}>
					<AppTable
						defaultTablesConfig={defaultTablesConfig}
						columns={tableColumns}
						estimatedRowHeight={44}
						rowGetter={webexMeetingsRowGetter}
						selectors={webexMeetingsSelectors}
						actions={webexMeetingsActions}
					/>
				</Panel>
				<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
					<WebexMeetingDetails />
				</Panel>
			</Panels>
		</>
	);
}
