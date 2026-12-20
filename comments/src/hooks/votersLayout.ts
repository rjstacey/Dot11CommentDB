import { setUiProperties, selectUiProperties } from "@/store/voters";
import { useBasicLayout } from "./useBasicLayout";

export const panelKeys = ["list", "detail"] as const;
export type PanelKey = (typeof panelKeys)[number];

export function useVotersLayout() {
	return useBasicLayout({ setUiProperties, selectUiProperties });
}
