import { setUiProperties, selectUiProperties } from "@/store/results";
import { useBasicLayout, panelKeys, type PanelKey } from "./useBasicLayout";

export { panelKeys, type PanelKey };

export function useResultsLayout() {
	return useBasicLayout({ setUiProperties, selectUiProperties });
}
