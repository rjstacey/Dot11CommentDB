import CommentHistory from "./CommentHistory";
import { FullscreenButton } from "../FullscreenButton";
import { ShowPdfButton } from "../ShowPdfButton";
import { ShowHistoryButton } from "../ShowHistoryButton";

export function CommentHistoryDetail({
	showHistory,
	setShowHistory
}: {
	showHistory: boolean;
	setShowHistory: (show: boolean) => void;
}) {
	return (
		<div className="main">
			<div className="d-flex justify-content-end gap-2">
				<ShowHistoryButton showHistory={showHistory} setShowHistory={setShowHistory} />
				<ShowPdfButton />
				<FullscreenButton />
			</div>
			<CommentHistory />
		</div>
	);
}
