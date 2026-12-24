import { Button } from "react-bootstrap";
import { ShowDetailButton, TableColumnSelector } from "@802tools/common";
import { displayDateRange } from "@802tools/common";

import { useAppSelector } from "@/store/hooks";
import { selectRecentSessions } from "@/store/sessions";
import { sessionParticipationSelectors, sessionParticipationActions } from "@/store/sessionParticipation";

import { BulkStatusUpdate } from "./BulkStatusUpdate";
import { useTableColumns } from "./tableColumns";
import { refresh } from "./loader";
import { useSessionParticipationLayout } from "@/hooks/sessionParticipationLayout";

function SessionSummary() {
	const sessions = useAppSelector(selectRecentSessions);

	return sessions.map((session) => (
		<div key={session.id} className="d-flex flex-column" style={{ maxWidth: 200 }}>
			<div className="text-nowrap">
				{session.number} {session.type === "p" ? "P: " : "I: "}{" "}
				{displayDateRange(session.startDate, session.endDate)}
			</div>
			<div className="text-truncate">{session.name}</div>
			<div className="d-flex">{`(${session.attendees} attendees)`}</div>
		</div>
	));
}

export function SessionParticipationActions() {
	const tableColumns = useTableColumns();
	const { isNarrow, showDetail, toggleShowDetail } = useSessionParticipationLayout();

	return (
		<div className="d-flex flex-wrap align-items-center gap-2 w-100 p-2">
			<div className="d-flex align-items-center gap-2 overflow-auto">
				<SessionSummary />
			</div>
			<div className="d-flex align-items-center gap-2 ms-auto">
				<TableColumnSelector
					columns={tableColumns}
					selectors={sessionParticipationSelectors}
					actions={sessionParticipationActions}
				/>
				<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
			</div>
			<div className="d-flex align-items-center gap-2 ms-auto">
				<BulkStatusUpdate isSession={true} />
				<Button
					className="bi-arrow-repeat"
					variant="outline-primary"
					name="refresh"
					title="Refresh"
					onClick={refresh}
				/>
			</div>
		</div>
	);
}
