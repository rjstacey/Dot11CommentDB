import { useCallback, useMemo } from "react";
import type { Action } from "@reduxjs/toolkit";
import isEqual from "lodash.isequal";
import { useMediaNarrow } from "@802tools/common";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { RootState } from "@/store";

export const panelKeys = ["list", "detail"] as const;
export type PanelKey = (typeof panelKeys)[number];

export function usePanelsLayout({
	selectUiProperties,
	setUiProperties
}: {
	selectUiProperties: (state: RootState) => Record<string, unknown>;
	setUiProperties: (properties: { showDetail: boolean } | { panelWidths: Record<string, number> }) => Action;
}) {
	const dispatch = useAppDispatch();
	const showDetail = useAppSelector((state) => (selectUiProperties(state).showDetail || false) as boolean);
	const setShowDetail = useCallback(
		(showDetail: boolean) => dispatch(setUiProperties({ showDetail })),
		[dispatch, setUiProperties]
	);
	const toggleShowDetail = useCallback(() => setShowDetail(!showDetail), [setShowDetail, showDetail]);
	const widths = useAppSelector(
		(state) => (selectUiProperties(state).panelWidths || {}) as Record<string, number>,
		isEqual
	);
	const setWidths = useCallback(
		(panelWidths: Record<string, number>) => dispatch(setUiProperties({ panelWidths })),
		[dispatch, setUiProperties]
	);
	const onMediaNarrow = useCallback(() => setShowDetail(false), [setShowDetail]);
	const { isNarrow } = useMediaNarrow(onMediaNarrow);
	const panels: PanelKey[] = useMemo(
		() => (isNarrow ? (showDetail ? ["detail"] : ["list"]) : showDetail ? ["list", "detail"] : ["list"]),
		[isNarrow, showDetail]
	);

	return { isNarrow, panels, showDetail, toggleShowDetail, widths, setWidths };
}
