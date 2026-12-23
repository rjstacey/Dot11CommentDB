import { Button } from "react-bootstrap";

export function ShowDetailButton({
	isNarrow,
	showDetail,
	toggleShowDetail
}: {
	isNarrow?: boolean;
	showDetail: boolean;
	toggleShowDetail: () => void;
}) {
	return (
		<Button
			variant="outline-secondary"
			title={showDetail ? "Hide detail" : "Show detail"}
			aria-label={showDetail ? "Hide detail" : "Show detail"}
			aria-pressed={showDetail}
			active={showDetail}
			onClick={toggleShowDetail}
			className="split-panel-button"
		>
			<i
				className={(isNarrow ? (showDetail ? "bi-zoom-out" : "bi-zoom-in") : "bi-layout-split") + " me-1"}
				aria-hidden="true"
			/>
			<span className={isNarrow ? "d-none" : undefined}>{"Detail"}</span>
		</Button>
	);
}
