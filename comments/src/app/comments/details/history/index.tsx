import CommentHistory from "./CommentHistory";
import { FullscreenButton } from "../FullscreenButton";
import { ShowHistoryButton } from "../ShowHistoryButton";

export function CommentHistoryDetail({
	showHistory,
	setShowHistory,
}: {
	showHistory: boolean;
	setShowHistory: (show: boolean) => void;
}) {
	return (
		<div className="main">
			<div className="d-flex justify-content-end gap-2">
				<ShowHistoryButton
					showHistory={showHistory}
					setShowHistory={setShowHistory}
				/>
				<FullscreenButton />
			</div>
			<CommentHistory />
		</div>
	);
}
