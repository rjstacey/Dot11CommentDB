import { setUiProperties, selectUiProperties } from "@/store/ballots";
import { useBasicLayout, panelKeys, type PanelKey } from "./useBasicLayout";

export { panelKeys, type PanelKey };

export function useBallotsLayout() {
	return useBasicLayout({ setUiProperties, selectUiProperties });
}
