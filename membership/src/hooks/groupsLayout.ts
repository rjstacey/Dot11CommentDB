import { setUiProperties, selectUiProperties } from "@/store/groups";
import { useBasicLayout, panelKeys, type PanelKey } from "./useBasicLayout";

export { panelKeys, type PanelKey };

export function useGroupsLayout() {
	return useBasicLayout({ setUiProperties, selectUiProperties });
}
