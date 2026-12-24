import { Row, Col } from "react-bootstrap";
import { AppTable, ShowFilters, GlobalFilter, Panels, Panel } from "@802tools/common";
import { useSessionParticipationLayout } from "@/hooks/sessionParticipationLayout";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
	fields,
	sessionParticipationSelectors,
	sessionParticipationActions,
	selectSessionParticipationSelected,
	setSessionParticipationSelected
} from "@/store/sessionParticipation";

import { MembersDetail } from "../members/detail";
import { useTableColumns, useDefaultTablesConfig } from "./tableColumns";

export function SessionParticipationTable() {
	const dispatch = useAppDispatch();

	const selected = useAppSelector(selectSessionParticipationSelected);

	const columns = useTableColumns();
	const defaultTablesConfig = useDefaultTablesConfig();
	const { panels, widths, setWidths } = useSessionParticipationLayout();

	return (
		<>
			<Row className="align-items-center w-100">
				<Col>
					<ShowFilters
						selectors={sessionParticipationSelectors}
						actions={sessionParticipationActions}
						fields={fields}
					/>
				</Col>
				<Col xs={3} sm={2}>
					<GlobalFilter selectors={sessionParticipationSelectors} actions={sessionParticipationActions} />
				</Col>
			</Row>

			<Panels widths={widths} setWidths={setWidths}>
				<Panel key="list" isVisible={panels.includes("list")}>
					<AppTable
						columns={columns}
						estimatedRowHeight={50}
						selectors={sessionParticipationSelectors}
						actions={sessionParticipationActions}
						defaultTablesConfig={defaultTablesConfig}
					/>
				</Panel>
				<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
					<MembersDetail
						selected={selected}
						setSelected={(ids) => dispatch(setSessionParticipationSelected(ids))}
					/>
				</Panel>
			</Panels>
		</>
	);
}
