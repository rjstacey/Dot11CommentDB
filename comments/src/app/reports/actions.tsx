import { useParams } from "react-router";
import { Row, Col, Button } from "react-bootstrap";
import { useAppSelector } from "@/store/hooks";
import { refresh } from "../comments/loader";
import { selectIsOnline } from "@/store/offline";
import ProjectBallotSelector from "@/components/ProjectBallotSelector";
import { useReportData } from "./reportData";
import { renderTableToClipboard } from "./clipboard";

export function ReportsActions() {
	const isOnline = useAppSelector(selectIsOnline);
	const { report } = useParams();
	const data = useReportData(report);

	return (
		<div className="d-flex w-100 justify-content-between align-items-center gap-2 m-2">
			<div className="d-flex align-items-center gap-2">
				<ProjectBallotSelector />
			</div>
			<div className="d-flex justify-content-end gap-2">
				<Button
					variant="outline-secondary"
					className="bi-copy"
					title="Copy report to clipboard"
					aria-label="Copy report to clipboard"
					onClick={() => renderTableToClipboard(data)}
				/>
				<Button
					variant="outline-secondary"
					className="bi-arrow-repeat"
					title="Refresh"
					aria-label="Refresh"
					onClick={refresh}
					disabled={!isOnline}
				/>
			</div>
		</div>
	);
}
