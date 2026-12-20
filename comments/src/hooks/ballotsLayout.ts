import { setUiProperties, selectUiProperties } from "@/store/ballots";
import { useBasicLayout } from "./useBasicLayout";

export const panelKeys = ["list", "detail"] as const;
export type PanelKey = (typeof panelKeys)[number];

export function useBallotsLayout() {
	return useBasicLayout({ setUiProperties, selectUiProperties });
}
