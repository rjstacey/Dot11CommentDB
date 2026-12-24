import { useParams } from "react-router";
import { Row, Col, Button, Spinner } from "react-bootstrap";

import { useAppSelector } from "@/store/hooks";
import { selectMeetingAttendanceState } from "@/store/imatMeetingAttendance";

import SessionSelectorNav from "@/components/SessionSelectorNav";
import { copyChartToClipboard, downloadChart } from "@/components/copyChart";
import { refresh } from "./loader";

export function ReportsActions() {
	const { chart } = useParams();
	const { loading } = useAppSelector(selectMeetingAttendanceState);

	return (
		<div className="d-flex flex-wrap align-content-center gap-2 w-100 p-2">
			<div className="d-flex align-items-center gap-2">
				<SessionSelectorNav />
			</div>
			<div className="d-flex align-items-center gap-2 ms-auto">
				<Spinner hidden={!loading} />
				<Button
					variant="outline-secondary"
					className="bi-copy"
					title="Copy chart to clipboard"
					aria-label="Copy chart to clipboard"
					onClick={() => copyChartToClipboard()}
					disabled={!chart}
				/>
				<Button
					variant="outline-secondary"
					className="bi-cloud-download"
					name="export"
					title="Export chart"
					aria-label="Export chart"
					//disabled={!showChart}
					onClick={downloadChart}
				/>
				<Button
					variant="outline-secondary"
					className="bi-arrow-repeat"
					title="Refresh"
					aria-label="Refresh"
					onClick={refresh}
				/>
			</div>
		</div>
	);
}
