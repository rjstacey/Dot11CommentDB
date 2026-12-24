import { Row } from "react-bootstrap";
import { AppTable, Panels, Panel, ShowFilters, RowGetterProps } from "@802tools/common";

import { useAppSelector } from "@/store/hooks";
import {
	fields,
	getField,
	selectUiProperties,
	meetingsSelectors,
	meetingsActions,
	SyncedMeeting
} from "@/store/meetings";

import MeetingsCalendar from "./MeetingsCalendar";
import { MeetingsDetails } from "./details";
import ShowSlots from "./ShowSlots";

import { tableColumns, defaultTablesConfig } from "./tableColumns";
import { usePanelsLayout } from "@/hooks/usePanelsLayout";

/*
 * Don't display date and time if it is the same as previous line
 */
function rowGetter({ rowIndex, ids, entities }: RowGetterProps<SyncedMeeting>) {
	const meeting = entities[ids[rowIndex]]!;
	const b = {
		...meeting,
		day: getField(meeting, "day"),
		date: getField(meeting, "date"),
		dayDate: getField(meeting, "dayDate"),
		timeRange: getField(meeting, "timeRange"),
		location: getField(meeting, "location")
	};
	if (rowIndex > 0) {
		const b_prev = entities[ids[rowIndex - 1]]!;
		if (b.day === getField(b_prev, "day")) {
			b.day = "";
			if (b.date === getField(b_prev, "date")) {
				b.date = "";
				b.dayDate = "";
				if (b.timeRange === getField(b_prev, "timeRange")) b.timeRange = "";
			}
		}
	}
	return b;
}

export function MeetingsMain() {
	const showDays: number = useAppSelector(selectUiProperties).showDays | 0;
	const { panels, widths, setWidths } = usePanelsLayout({
		selectUiProperties: meetingsSelectors.selectUiProperties,
		setUiProperties: meetingsActions.setUiProperties
	});

	return (
		<>
			<Row className="w-100">
				{showDays > 0 ? (
					<ShowSlots />
				) : (
					<ShowFilters selectors={meetingsSelectors} actions={meetingsActions} fields={fields} />
				)}
			</Row>
			<Panels widths={widths} setWidths={setWidths}>
				{showDays > 0 ? (
					<Panel key="list" isVisible={panels.includes("list")} className="d-flex flex-column">
						<MeetingsCalendar nDays={showDays} />
					</Panel>
				) : (
					<Panel key="list" isVisible={panels.includes("list")}>
						<AppTable
							defaultTablesConfig={defaultTablesConfig}
							columns={tableColumns}
							estimatedRowHeight={32}
							measureRowHeight
							selectors={meetingsSelectors}
							actions={meetingsActions}
							rowGetter={rowGetter}
						/>
					</Panel>
				)}
				<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
					<MeetingsDetails />
				</Panel>
			</Panels>
		</>
	);
}
