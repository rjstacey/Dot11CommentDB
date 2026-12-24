import { useParams, useLocation } from "react-router";
import { Button } from "react-bootstrap";

import { ShowDetailButton, TableColumnSelector } from "@802tools/common";
import { SessionSelectorNav } from "./SessionSelectorNav";
import { SessionAttendanceSubmenu } from "./submenu";
import { ImportRegistration } from "./ImportRegistration";
import { Updates } from "./Updates";
import { ExportAttendeesList } from "./ExportAttendeesList";
import { refresh as imatRefresh } from "../attendance/loader";
import { useSessionAttendanceLayout, useSessionRegistrationLayout } from "@/hooks/sessionAttendanceLayout";

import {
	tableColumns as imatTableColumns,
	quickSelect as imatQuickSelect,
	selectors as imatTableSelectors,
	actions as imatTableActions
} from "../attendance/tableColumns";
import {
	tableColumns as regTableColumns,
	selectors as regTableSelectors,
	actions as regTableActions
} from "../registration/tableColumns";

function useRoute() {
	const { pathname } = useLocation();
	if (/attendance$/i.test(pathname)) return "attendance";
	if (/registration$/i.test(pathname)) return "registration";
	return "";
}

export function SessionAttendanceActions() {
	const params = useParams();
	const groupName = params.groupName!;
	const sessionNumber = Number(params.sessionNumber);

	const route = useRoute();
	const attendanceLayout = useSessionAttendanceLayout();
	const registrationLayout = useSessionRegistrationLayout();
	const layout = route === "attendance" ? attendanceLayout : registrationLayout;
	let refresh: (() => void) | undefined = undefined;
	let actions: React.ReactElement | undefined = undefined;
	if (route === "attendance") {
		refresh = imatRefresh;
		actions = (
			<>
				<div className="d-flex align-items-center gap-2 ms-auto">
					<TableColumnSelector
						columns={imatTableColumns}
						selectors={imatTableSelectors}
						actions={imatTableActions}
						quickSelect={imatQuickSelect}
					/>
					<ShowDetailButton
						isNarrow={layout.isNarrow}
						showDetail={layout.showDetail}
						toggleShowDetail={layout.toggleShowDetail}
					/>
				</div>
				<Updates />
				<ExportAttendeesList groupName={groupName} sessionNumber={sessionNumber} />
			</>
		);
	} else if (route === "registration") {
		actions = (
			<>
				<div className="d-flex align-items-center gap-2 ms-auto">
					<TableColumnSelector
						columns={regTableColumns}
						selectors={regTableSelectors}
						actions={regTableActions}
					/>
					<ShowDetailButton
						isNarrow={layout.isNarrow}
						showDetail={layout.showDetail}
						toggleShowDetail={layout.toggleShowDetail}
					/>
				</div>
				<ImportRegistration groupName={groupName} sessionNumber={sessionNumber} />
			</>
		);
	}

	return (
		<div className="d-flex w-100 align-items-center p-2">
			<SessionSelectorNav />
			{sessionNumber && (
				<>
					<SessionAttendanceSubmenu />
					<div className="d-flex align-items-center gap-2 ms-auto">
						{actions}
						<Button
							variant="outline-primary"
							className="bi-arrow-repeat"
							title="Refresh"
							onClick={refresh}
							disabled={!refresh}
						/>
					</div>
				</>
			)}
		</div>
	);
}
