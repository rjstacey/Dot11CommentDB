import { useParams, Link } from "react-router";
import { Button, Spinner, Row, Col } from "react-bootstrap";

import ImatMeetingInfo from "@/components/ImatMeetingInfo";
import ImatBreakoutInfo from "@/components/ImatBreakoutInfo";
import { refresh } from "./loader";
import { useAppSelector } from "@/store/hooks";
import { selectImatMeetingsState } from "@/store/imatMeetings";
import { selectBreakoutsState } from "@/store/imatBreakouts";

export function ImatAttendanceActions() {
	const params = useParams();
	const meetingNumber = Number(params.meetingNumber);
	const breakoutNumber = Number(params.breakoutNumber);
	const { loading: loadingMeetings } = useAppSelector(selectImatMeetingsState);
	const { loading: loadingBreakouts } = useAppSelector(selectBreakoutsState);

	return (
		<div className="d-flex flex-wrap align-items-center gap-2 w-100 p-2">
			<div className="d-flex align-items-center gap-2">
				<ImatMeetingInfo imatMeetingId={meetingNumber} />
			</div>
			<div className="d-flex align-items-center gap-2 ms-auto">
				<ImatBreakoutInfo imatMeetingId={meetingNumber} breakoutId={breakoutNumber} />
			</div>
			<div className="d-flex align-items-center gap-2 ms-auto">
				<Spinner hidden={!loadingMeetings && !loadingBreakouts} />
				<Button
					variant="outline-secondary"
					className="bi-arrow-repeat"
					title="Refresh"
					aria-label="Refresh"
					onClick={() => refresh(meetingNumber, breakoutNumber)}
				/>
				<Link to={`../imatBreakouts/${meetingNumber}`} className="btn btn-outline-primary bi-x" />
			</div>
		</div>
	);
}
