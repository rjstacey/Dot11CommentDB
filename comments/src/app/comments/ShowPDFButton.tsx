import { Button } from "react-bootstrap";

import { useCommentsLayout } from "@/hooks/commentsLayout";

export function ShowPDFButton() {
	const { showPdf, toggleShowPdf } = useCommentsLayout();

	return (
		<Button
			variant="outline-danger"
			title={showPdf ? "Hide PDF" : "Show PDF"}
			aria-label={showPdf ? "Hide PDF" : "Show PDF"}
			aria-pressed={showPdf}
			active={showPdf}
			onClick={toggleShowPdf}
		>
			<i className="bi-file-pdf" />
		</Button>
	);
}
