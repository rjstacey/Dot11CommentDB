import { Button } from "react-bootstrap";

import { useCommentsLayout } from "@/hooks/commentsLayout";

export function PdfButton() {
	const { panels, toLayout } = useCommentsLayout();
	const isPdfVisible = panels.includes("pdf");

	const togglePdf = () => {
		const newPanels = panels.slice();
		const i = newPanels.findIndex((panel) => panel === "pdf" || panel === "detail");
		if (i >= 0) newPanels[i] = newPanels[i] === "pdf" ? "detail" : "pdf";
		toLayout(newPanels);
	};

	return (
		<Button
			variant="outline-danger"
			title={isPdfVisible ? "Hide PDF" : "Show PDF"}
			aria-label={isPdfVisible ? "Hide PDF" : "Show PDF"}
			aria-pressed={isPdfVisible}
			active={isPdfVisible}
			onClick={togglePdf}
		>
			<i className="bi-file-pdf" />
		</Button>
	);
}
