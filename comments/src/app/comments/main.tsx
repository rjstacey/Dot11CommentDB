import { panelKeys, type PanelKey, useCommentsLayout } from "@/hooks/commentsLayout";

import { CommentsListFilters, CommentsList } from "./list";
import { CommentsDetail } from "./details";
import { CommentsPdf } from "./pdf";
import { Panels, Panel } from "./panels";

import "./comments.css";

function getPanelContent(key: PanelKey) {
	if (key === "list") {
		return <CommentsList />;
	} else if (key === "detail") {
		return <CommentsDetail />;
	} else if (key === "pdf") {
		return <CommentsPdf />;
	}
}

export function CommentsMain() {
	const { panels, widths, setWidths } = useCommentsLayout();

	return (
		<>
			{panels.includes("list") && <CommentsListFilters />}

			<Panels widths={widths} setWidths={setWidths}>
				{panelKeys.map((key) => (
					<Panel
						key={key}
						className={key === "detail" ? "details-panel" : key === "pdf" ? "pdf-panel" : undefined}
						isVisible={panels.includes(key)}
					>
						{getPanelContent(key)}
					</Panel>
				))}
			</Panels>
		</>
	);
}
