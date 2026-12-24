import { Row, Col } from "react-bootstrap";
import { AppTable, Panels, Panel, ShowFilters, GlobalFilter } from "@802tools/common";

import { useSessionAttendanceLayout } from "@/hooks/sessionAttendanceLayout";

import { sessionAttendeesSelectors, sessionAttendeesActions, fields } from "@/store/imatAttendanceSummary";

import { MemberAttendanceDetail } from "./detail";
import { tableColumns, defaultTablesConfig } from "./tableColumns";

export function SessionAttendanceTable() {
	const { panels, widths, setWidths } = useSessionAttendanceLayout();

	return (
		<>
			<Row className="align-items-center w-100">
				<Col>
					<ShowFilters
						selectors={sessionAttendeesSelectors}
						actions={sessionAttendeesActions}
						fields={fields}
					/>
				</Col>
				<Col xs={3} sm={2}>
					<GlobalFilter selectors={sessionAttendeesSelectors} actions={sessionAttendeesActions} />
				</Col>
			</Row>
			<Panels widths={widths} setWidths={setWidths}>
				<Panel key="list" isVisible={panels.includes("list")}>
					<AppTable
						columns={tableColumns}
						estimatedRowHeight={50}
						defaultTablesConfig={defaultTablesConfig}
						selectors={sessionAttendeesSelectors}
						actions={sessionAttendeesActions}
					/>
				</Panel>
				<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
					<MemberAttendanceDetail />
				</Panel>
			</Panels>
		</>
	);
}

export default SessionAttendanceTable;
