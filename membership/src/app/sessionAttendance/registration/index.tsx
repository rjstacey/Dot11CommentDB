import { Row, Col } from "react-bootstrap";
import { AppTable, ShowFilters, GlobalFilter, Panel, Panels } from "@802tools/common";

import { useSessionRegistrationLayout } from "@/hooks/sessionAttendanceLayout";
import { sessionRegistrationSelectors, sessionRegistrationActions, fields } from "@/store/sessionRegistration";
import { tableColumns, defaultTablesConfig } from "./tableColumns";
import { RegistrationDetail } from "./detail";

export function SessionRegistrationTable() {
	const { panels, widths, setWidths } = useSessionRegistrationLayout();

	return (
		<>
			<Row className="align-items-center w-100">
				<Col>
					<ShowFilters
						selectors={sessionRegistrationSelectors}
						actions={sessionRegistrationActions}
						fields={fields}
					/>
				</Col>
				<Col xs={3} sm={2}>
					<GlobalFilter selectors={sessionRegistrationSelectors} actions={sessionRegistrationActions} />
				</Col>
			</Row>
			<Panels widths={widths} setWidths={setWidths}>
				<Panel key="list" isVisible={panels.includes("list")}>
					<AppTable
						columns={tableColumns}
						estimatedRowHeight={50}
						defaultTablesConfig={defaultTablesConfig}
						selectors={sessionRegistrationSelectors}
						actions={sessionRegistrationActions}
					/>
				</Panel>
				<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
					<RegistrationDetail />
				</Panel>
			</Panels>
		</>
	);
}

export default SessionRegistrationTable;
