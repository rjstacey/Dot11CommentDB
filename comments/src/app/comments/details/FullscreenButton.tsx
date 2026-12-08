import { Button } from "react-bootstrap";

import { useCommentsSearch } from "@/hooks/commentsSearch";

export function FullscreenButton() {
	const { layout, setLayout } = useCommentsSearch();
	const isFullscreen = layout === "detail";

	const toggleFullscreen = () => {
		setLayout(isFullscreen ? "list-detail" : "detail");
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
