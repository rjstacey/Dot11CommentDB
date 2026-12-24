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
	let extraActions: React.ReactElement | undefined;
	let layoutActions: React.ReactElement | undefined;
	if (route === "attendance") {
		refresh = imatRefresh;
		layoutActions = (
			<>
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
			</>
		);
		extraActions = (
			<>
				<Updates />
				<ExportAttendeesList groupName={groupName} sessionNumber={sessionNumber} />
			</>
		);
	} else if (route === "registration") {
		layoutActions = (
			<>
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
			</>
		);
		extraActions = <ImportRegistration groupName={groupName} sessionNumber={sessionNumber} />;
	}

	return (
		<div className="d-flex flex-wrapalign-items-center w-100 p-2">
			<SessionSelectorNav />
			{sessionNumber && (
				<>
					<SessionAttendanceSubmenu />
					<div className="d-flex align-items-center gap-2 ms-auto">{layoutActions}</div>
					<div className="d-flex align-items-center gap-2 ms-auto">
						{extraActions}
						<Button
							variant="outline-secondary"
							className="bi-arrow-repeat"
							title="Refresh"
							aria-label="Refresh"
							onClick={refresh}
							disabled={!refresh}
						/>
					</div>
				</>
			)}
		</div>
	);
}
