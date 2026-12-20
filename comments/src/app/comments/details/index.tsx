import { useState } from "react";
import { CommentEditDetail } from "./edit";
import { CommentsPdf } from "./pdf";
import { CommentHistoryDetail } from "./history";

import "./details.css";

export function CommentsDetail({ show }: { show: "detail" | "pdf" | undefined }) {
	const [showHistory, setShowHistory] = useState(false);

	if (show === "pdf") return <CommentsPdf />;

	if (showHistory) return <CommentHistoryDetail showHistory={showHistory} setShowHistory={setShowHistory} />;
	else return <CommentEditDetail showHistory={showHistory} setShowHistory={setShowHistory} />;
}
