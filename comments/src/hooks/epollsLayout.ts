import { setUiProperties, selectUiProperties } from "@/store/epolls";
import { useBasicLayout } from "./useBasicLayout";

export const panelKeys = ["list", "detail"] as const;
export type PanelKey = (typeof panelKeys)[number];

export function useEpollsLayout() {
	return useBasicLayout({ setUiProperties, selectUiProperties });
}
