import { Button } from "react-bootstrap";
import { TableColumnSelector } from "@802tools/common";

import { imatMeetingsSelectors, imatMeetingsActions } from "@/store/imatMeetings";

import { tableColumns, quickSelect } from "./tableColumns";
import { refresh } from "./route";

export function ImatMeetingsActions() {
	return (
		<div className="d-flex flex-wrap align-items-center gap-2 w-100 p-2">
			<div className="d-flex align-items-center gap-2 ms-auto">
				<TableColumnSelector
					columns={tableColumns}
					quickSelect={quickSelect}
					selectors={imatMeetingsSelectors}
					actions={imatMeetingsActions}
				/>
			</div>
			<div className="d-flex align-items-center gap-2 ms-auto">
				<Button
					variant="outline-secondary"
					className="bi-arrow-repeat"
					title="Refresh"
					aria-label="Refresh"
					onClick={refresh}
				/>
			</div>
		</div>
	);
}
