import { Button } from "react-bootstrap";

import { useCommentsLayout } from "@/hooks/commentsLayout";

export function FullscreenButton() {
	const { panels, toLayout } = useCommentsLayout();
	const isFullscreen = panels.length === 1 && panels[0] !== "list";
	const toggleFullscreen = () => toLayout(isFullscreen ? ["list", panels[0]] : [panels[panels.length - 1]]);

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
