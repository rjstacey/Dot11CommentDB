import { Button } from "react-bootstrap";
import clsx from "clsx";
import { useCommentsLayout } from "@/hooks/commentsLayout";

export function ShowDetailButton() {
	const { showDetail, toggleShowDetail, isNarrow } = useCommentsLayout();

	return (
		<Button
			variant="outline-secondary"
			title={showDetail ? "Hide detail" : "Show detail"}
			aria-label={showDetail ? "Hide detail" : "Show detail"}
			aria-pressed={showDetail}
			active={showDetail}
			onClick={toggleShowDetail}
		>
			<i className={clsx(isNarrow ? "bi-zoom-in" : "bi-layout-split", "me-1")} />
			<span className={clsx({ "d-none": isNarrow })}>Detail</span>
		</Button>
	);
}
