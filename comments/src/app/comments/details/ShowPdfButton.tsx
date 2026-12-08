import { Button } from "react-bootstrap";

import { useCommentsSearch, type Layout } from "@/hooks/commentsSearch";

const addDraftPanel = (layout: Layout): Layout => {
	const panels = layout.split("-").filter((panel) => panel === "list" || panel === "detail");
	if (panels.includes("detail")) {
		return (panels.includes("list") ? "list-draft" : "draft") as Layout;
	}
	return layout;
};

const removeDraftPanel = (layout: Layout): Layout => {
	const panels = layout.split("-").filter((panel) => panel === "list" || panel === "draft");
	return (panels.includes("list") ? "list-detail" : "detail") as Layout;
};

export const togglePdfLayout = (layout: Layout): Layout => {
	return layout.includes("draft") ? removeDraftPanel(layout) : addDraftPanel(layout);
};

export function ShowPdfButton() {
	const { layout, setLayout } = useCommentsSearch();
	const isPdfVisible = layout.includes("draft");

	const togglePdf = () => {
		setLayout(togglePdfLayout(layout));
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
