import { setUiProperties, selectUiProperties } from "@/store/epolls";
import { useBasicLayout, panelKeys, type PanelKey } from "./useBasicLayout";

export { panelKeys, type PanelKey };

export function useEpollsLayout() {
	return useBasicLayout({ setUiProperties, selectUiProperties });
}
