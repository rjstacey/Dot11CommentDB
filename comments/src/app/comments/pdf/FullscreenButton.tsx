import { Button } from "react-bootstrap";

import { useCommentsSearch } from "@/hooks/commentsSearch";

export function PdfFullscreenButton() {
	const { layout, setLayout } = useCommentsSearch();
	const isFullscreen = layout === "draft";

	const toggleFullscreen = () => {
		setLayout(isFullscreen ? "list-draft" : "draft");
	};

	return (
		<Button
			variant="outline-secondary"
			title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
			aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
			aria-pressed={isFullscreen}
			onClick={toggleFullscreen}
		>
			<i className={isFullscreen ? "bi-arrows-collapse" : "bi-arrows-fullscreen"} />
		</Button>
	);
}
