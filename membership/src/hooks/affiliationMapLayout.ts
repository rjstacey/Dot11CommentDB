import { affiliationMapActions, affiliationMapSelectors } from "@/store/affiliationMap";
import { useBasicLayout } from "./useBasicLayout";

export function useAffiliationMapLayout() {
	return useBasicLayout({
		setUiProperties: affiliationMapActions.setUiProperties,
		selectUiProperties: affiliationMapSelectors.selectUiProperties
	});
}
