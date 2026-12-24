import { selectUiProperties, sessionAttendeesActions } from "@/store/imatAttendanceSummary";
import { sessionRegistrationActions, sessionRegistrationSelectors } from "@/store/sessionRegistration";
import { useBasicLayout } from "./useBasicLayout";

export function useSessionAttendanceLayout() {
	return useBasicLayout({
		setUiProperties: sessionAttendeesActions.setUiProperties,
		selectUiProperties
	});
}

export function useSessionRegistrationLayout() {
	return useBasicLayout({
		setUiProperties: sessionRegistrationActions.setUiProperties,
		selectUiProperties: sessionRegistrationSelectors.selectUiProperties
	});
}
