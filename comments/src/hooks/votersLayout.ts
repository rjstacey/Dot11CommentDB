import { setUiProperties, selectUiProperties } from "@/store/voters";
import { useBasicLayout, panelKeys, type PanelKey } from "./useBasicLayout";

export { panelKeys, type PanelKey };

export function useVotersLayout() {
	return useBasicLayout({ setUiProperties, selectUiProperties });
}
