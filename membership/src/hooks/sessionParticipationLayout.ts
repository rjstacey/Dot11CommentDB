import { setUiProperties, selectUiProperties } from "@/store/sessionParticipation";
import { useBasicLayout, panelKeys, type PanelKey } from "./useBasicLayout";

export { panelKeys, type PanelKey };

export function useSessionParticipationLayout() {
	return useBasicLayout({ setUiProperties, selectUiProperties });
}
