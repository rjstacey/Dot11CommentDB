import { useParams } from "react-router";
import { Row, Col, Button } from "react-bootstrap";
import { ShowDetailButton, TableColumnSelector } from "@802tools/common";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
	meetingsSelectors,
	meetingsActions,
	selectUiProperties,
	setUiProperties,
	setSelectedSlots
} from "@/store/meetings";

import SessionSelectorNav from "@/components/SessionSelectorNav";

import { EmailHostKeys } from "./EmailHostKeys";
import { DisplayFormatSelect } from "./DisplayFormatSelect";
import CopyMeetingListButton from "./CopyMeetingList";

import { tableColumns } from "./tableColumns";
import { refresh } from "./route";
import { usePanelsLayout } from "@/hooks/usePanelsLayout";

function MeetingsActions() {
	const dispatch = useAppDispatch();
	const { isNarrow, showDetail, toggleShowDetail } = usePanelsLayout({
		selectUiProperties: meetingsSelectors.selectUiProperties,
		setUiProperties: meetingsActions.setUiProperties
	});
	const params = useParams();
	const sessionNumber = "sessionNumber" in params ? Number(params.sessionNumber) : null;

	const showDays: number = useAppSelector(selectUiProperties).showDays || 0;
	const setShowDays = (showDays: number) => dispatch(setUiProperties({ showDays }));

	function changeShowDays(newShowDays: number) {
		if (showDays !== 0 && newShowDays === 0) dispatch(setSelectedSlots([]));
		setShowDays(newShowDays);
	}

	return (
		<div className="d-flex flex-wrap align-content-center gap-2 w-100 p-2">
			<div className="d-flex align-items-center gap-2">
				<SessionSelectorNav allowShowDateRange />
			</div>

			{sessionNumber !== null && (
				<div className="d-flex align-items-center gap-2 ms-auto">
					{showDays === 0 && (
						<TableColumnSelector
							selectors={meetingsSelectors}
							actions={meetingsActions}
							columns={tableColumns}
						/>
					)}
					<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
				</div>
			)}

			<div className="d-flex align-items-center gap-2 ms-auto">
				<DisplayFormatSelect value={showDays} onChange={changeShowDays} disabled={sessionNumber === null} />
				<EmailHostKeys disabled={sessionNumber === null} />
				<CopyMeetingListButton disabled={sessionNumber === null} />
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

export default MeetingsActions;
