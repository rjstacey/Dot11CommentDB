import { Row, Col } from "react-bootstrap";
import { AppTable, ShowFilters, GlobalFilter, Panels, Panel } from "@802tools/common";
import { useMembersLayout } from "@/hooks/membersLayout";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fields, selectMembersSelected, setSelected, membersSelectors, membersActions } from "@/store/members";

import { tableColumns, defaultTablesConfig } from "./tableColumns";
import { MembersDetail } from "./detail";

export function MembersMain() {
	const dispatch = useAppDispatch();
	const selected = useAppSelector(selectMembersSelected);
	const { panels, widths, setWidths } = useMembersLayout();
	return (
		<>
			<Row className="align-items-center w-100">
				<Col>
					<ShowFilters selectors={membersSelectors} actions={membersActions} fields={fields} />
				</Col>
				<Col xs={3} sm={2}>
					<GlobalFilter selectors={membersSelectors} actions={membersActions} />
				</Col>
			</Row>

			<Panels widths={widths} setWidths={setWidths}>
				<Panel key="list" isVisible={panels.includes("list")}>
					<AppTable
						defaultTablesConfig={defaultTablesConfig}
						columns={tableColumns}
						estimatedRowHeight={50}
						selectors={membersSelectors}
						actions={membersActions}
					/>
				</Panel>
				<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
					<MembersDetail selected={selected} setSelected={(ids) => dispatch(setSelected(ids))} />
				</Panel>
			</Panels>
		</>
	);
}
