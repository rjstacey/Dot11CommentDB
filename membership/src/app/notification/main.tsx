import { Button, Row, Col } from "react-bootstrap";
import {
	AppTable,
	ShowFilters,
	Panels,
	Panel,
	GlobalFilter,
	displayDateRange,
	ShowDetailButton,
	TableColumnSelector
} from "@802tools/common";

import { useAppSelector } from "@/store/hooks";
import { useMembersLayout } from "@/hooks/membersLayout";
import { fields, membersSelectors, membersActions } from "@/store/members";
import { selectMostRecentAttendedSession } from "@/store/sessions";
import { selectMostRecentBallotSeries } from "@/store/ballotParticipation";

import { tableColumns, quickSelect, defaultTablesConfig } from "./tableColumns";
import { NotificationDetail } from "./detail";
import { refresh } from "./loader";

function MostRecentBallotSummary() {
	const ballotSeries = useAppSelector(selectMostRecentBallotSeries);

	let content: React.ReactNode;
	if (ballotSeries) {
		const ballotNamesStr = ballotSeries.ballotNames.join(", ");
		content = (
			<>
				<div>{ballotSeries.project}</div>
				<div>{displayDateRange(ballotSeries.start, ballotSeries.end)}</div>
				<div>{ballotNamesStr}</div>
			</>
		);
	} else {
		content = <i>None</i>;
	}

	return (
		<div className="d-flex flex-column" style={{ minWidth: 200 }}>
			<span className="fw-bold">Most recent ballot series:</span>
			{content}
		</div>
	);
}

function MostRecentSessionSummary() {
	const session = useAppSelector(selectMostRecentAttendedSession);

	let content: React.ReactNode;
	if (session) {
		content = (
			<>
				<div>
					{session.number} {session.type === "p" ? "Plenary: " : "Interim: "}{" "}
					{displayDateRange(session.startDate, session.endDate)}
				</div>
				<div
					style={{
						whiteSpace: "nowrap",
						textOverflow: "ellipsis",
						overflow: "hidden"
					}}
				>
					{session.name}
				</div>
				<div>{`(${session.attendees} attendees)`}</div>
			</>
		);
	} else {
		content = <i>None</i>;
	}

	return (
		<div className="d-flex flex-column" style={{ minWidth: 200 }}>
			<span className="fw-bold">Most recent session:</span>
			{content}
		</div>
	);
}

function NotificationMain() {
	const { isNarrow, showDetail, toggleShowDetail, panels, widths, setWidths } = useMembersLayout();

	return (
		<>
			<div className="d-flex flex-wrap align-items-center gap-2 w-100 p-2">
				<div className="d-flex align-items-center gap-3 overflow-auto">
					<MostRecentBallotSummary />
					<MostRecentSessionSummary />
				</div>
				<div className="d-flex align-items-center gap-2 ms-auto">
					<TableColumnSelector
						columns={tableColumns}
						selectors={membersSelectors}
						actions={membersActions}
						quickSelect={quickSelect}
					/>
					<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
				</div>
				<div className="d-flex align-items-center gap-2 ms-auto">
					<Button
						variant="outline-secondary"
						className="bi-arrow-repeat"
						title="Refresh"
						aria-label="Refresh"
						onClick={refresh}
					/>
				</div>
			</div>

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
				<Panel
					key="detail"
					isVisible={panels.includes("detail")}
					className="details-panel"
					style={{ overflow: "hidden" }}
				>
					<NotificationDetail />
				</Panel>
			</Panels>
		</>
	);
}

export default NotificationMain;
