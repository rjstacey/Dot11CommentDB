import { useRef } from "react";
import { Button } from "react-bootstrap";

import { useCommentsLayout } from "@/hooks/commentsLayout";

export function FullscreenButton() {
	const { isFullscreen, toggleFullscreen } = useCommentsLayout();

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
