import { Row, Col } from "react-bootstrap";
import { AppTable, ShowFilters, Panels, Panel, GlobalFilter } from "@802tools/common";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
	fields,
	setBallotParticipationSelected,
	selectBallotParticipationSelected,
	ballotParticipationSelectors,
	ballotParticipationActions
} from "@/store/ballotParticipation";

import { MembersDetail } from "../members/detail";
import { useTableColumns } from "./tableColumns";
import { useBallotParticipationLayout } from "@/hooks/ballotParticipationLayout";

export function BallotParticipationMain() {
	const dispatch = useAppDispatch();
	const selected = useAppSelector(selectBallotParticipationSelected);
	const { panels, widths, setWidths } = useBallotParticipationLayout();

	const [columns, defaultTablesConfig] = useTableColumns();

	return (
		<>
			<Row className="align-items-center w-100">
				<Col>
					<ShowFilters
						selectors={ballotParticipationSelectors}
						actions={ballotParticipationActions}
						fields={fields}
					/>
				</Col>
				<Col xs={3} sm={2}>
					<GlobalFilter selectors={ballotParticipationSelectors} actions={ballotParticipationActions} />
				</Col>
			</Row>

			<Panels widths={widths} setWidths={setWidths}>
				<Panel key="list" isVisible={panels.includes("list")}>
					<AppTable
						columns={columns}
						estimatedRowHeight={50}
						selectors={ballotParticipationSelectors}
						actions={ballotParticipationActions}
						defaultTablesConfig={defaultTablesConfig}
					/>
				</Panel>
				<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
					<MembersDetail
						selected={selected}
						setSelected={(ids) => dispatch(setBallotParticipationSelected(ids))}
					/>
				</Panel>
			</Panels>
		</>
	);
}
