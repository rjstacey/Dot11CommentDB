import { setUiProperties, selectUiProperties } from "@/store/members";
import { useBasicLayout, panelKeys, type PanelKey } from "./useBasicLayout";

export { panelKeys, type PanelKey };

export function useMembersLayout() {
	return useBasicLayout({ setUiProperties, selectUiProperties });
}
