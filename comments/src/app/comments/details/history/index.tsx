import CommentHistory from "./CommentHistory";
import { FullscreenButton } from "../../FullscreenButton";
import { PdfButton } from "../../PdfButton";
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
				<PdfButton />
				<FullscreenButton />
			</div>
			<CommentHistory />
		</div>
	);
}
