import { membershipOverTimeActions, membershipOverTimeSelectors } from "@/store/membershipOverTime";
import { useBasicLayout } from "./useBasicLayout";

export function useMembershipOverTimeLayout() {
	return useBasicLayout({
		setUiProperties: membershipOverTimeActions.setUiProperties,
		selectUiProperties: membershipOverTimeSelectors.selectUiProperties
	});
}
