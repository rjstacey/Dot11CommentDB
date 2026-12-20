import { setUiProperties, selectUiProperties } from "@/store/results";
import { useBasicLayout } from "./useBasicLayout";

export const panelKeys = ["list", "detail"] as const;
export type PanelKey = (typeof panelKeys)[number];

export function useResultsLayout() {
	return useBasicLayout({ setUiProperties, selectUiProperties });
}
