import { Row, Col, Button } from "react-bootstrap";
import { ShowDetailButton, TableColumnSelector } from "@802tools/common";

import { webexMeetingsSelectors, webexMeetingsActions } from "@/store/webexMeetings";

import SessionSelectorNav from "@/components/SessionSelectorNav";
import CopyWebexMeetingListButton from "./CopyWebexMeetingList";

import { tableColumns } from "./tableColumns";
import { refresh } from "./loader";
import { usePanelsLayout } from "@/hooks/usePanelsLayout";

function WebexMeetingsActions() {
	const { isNarrow, showDetail, toggleShowDetail } = usePanelsLayout({
		selectUiProperties: webexMeetingsSelectors.selectUiProperties,
		setUiProperties: webexMeetingsActions.setUiProperties
	});

	return (
		<div className="d-flex flex-wrap align-content-center gap-2 w-100 p-2">
			<div className="d-flex align-items-center gap-2">
				<SessionSelectorNav allowShowDateRange />
			</div>
			<div className="d-flex align-items-center gap-2 ms-auto">
				<TableColumnSelector
					columns={tableColumns}
					selectors={webexMeetingsSelectors}
					actions={webexMeetingsActions}
				/>
				<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
			</div>
			<div className="d-flex align-items-center gap-2 ms-auto">
				<CopyWebexMeetingListButton />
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

export default WebexMeetingsActions;
