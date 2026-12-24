import { useState, useEffect } from "react";

/** Media query to determine if the viewport is narrow */
export function useMediaNarrow(onMediaNarrow?: () => void) {
	const [isNarrow, setIsNarrow] = useState(false);
	useEffect(() => {
		const watch = window.matchMedia("(max-width: 900px)");
		setIsNarrow(watch.matches);
		const handler = (e: MediaQueryListEvent) => {
			const isNarrow = e.matches;
			setIsNarrow(isNarrow);
			if (isNarrow) onMediaNarrow?.();
		};
		watch.addEventListener("change", handler);
		return () => watch.removeEventListener("change", handler);
	}, [onMediaNarrow]);

	return { isNarrow };
}
