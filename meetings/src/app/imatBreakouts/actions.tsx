import { useNavigate, useParams } from "react-router";
import { Row, Col, Button } from "react-bootstrap";
import { ShowDetailButton, TableColumnSelector } from "@802tools/common";

import { imatBreakoutsSelectors, imatBreakoutsActions } from "@/store/imatBreakouts";
import { usePanelsLayout } from "@/hooks/usePanelsLayout";

import ImatMeetingSelector from "@/components/ImatMeetingSelector";

import { tableColumns } from "./tableColumns";
import { refresh } from "./route";

function ImatBreakoutsActions() {
	const navigate = useNavigate();
	const { isNarrow, showDetail, toggleShowDetail } = usePanelsLayout({
		selectUiProperties: imatBreakoutsSelectors.selectUiProperties,
		setUiProperties: imatBreakoutsActions.setUiProperties
	});

	const imatBreakoutMeetingId = Number(useParams().meetingNumber);
	const setImatBreakoutMeetingId = (imatMeetingId: number | null) => {
		navigate(imatMeetingId ? imatMeetingId.toString() : "");
	};

	return (
		<div className="d-flex flex-wrap align-items-center gap-2 w-100 p-2">
			<div className="d-flex align-items-center gap-2">
				<ImatMeetingSelector value={imatBreakoutMeetingId} onChange={setImatBreakoutMeetingId} />
			</div>

			{imatBreakoutMeetingId ? (
				<div className="d-flex align-items-center gap-2 ms-auto">
					<TableColumnSelector
						columns={tableColumns}
						selectors={imatBreakoutsSelectors}
						actions={imatBreakoutsActions}
					/>
					<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
				</div>
			) : null}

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

export default ImatBreakoutsActions;
