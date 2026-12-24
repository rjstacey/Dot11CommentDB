import { useCallback, useMemo } from "react";
import type { Action } from "@reduxjs/toolkit";
import isEqual from "lodash.isequal";
import { useMediaNarrow } from "@802tools/common";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { RootState } from "@/store";

export const panelKeys = ["list", "detail"] as const;
export type PanelKey = (typeof panelKeys)[number];

export function useBasicLayout({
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

	// Set panel widths
	const widths = useAppSelector(
		(state) => (selectUiProperties(state).panelWidths || {}) as Record<string, number>,
		isEqual
	);
	const setWidths = useCallback(
		(panelWidths: Record<string, number>) => dispatch(setUiProperties({ panelWidths })),
		[dispatch]
	);

	const onMediaNarrow = useCallback(() => setShowDetail(false), [setShowDetail]);
	const { isNarrow } = useMediaNarrow(onMediaNarrow);

	const panels: PanelKey[] = useMemo(() => {
		return isNarrow ? (showDetail ? ["detail"] : ["list"]) : showDetail ? ["list", "detail"] : ["list"];
	}, [isNarrow, showDetail]);

	return {
		isNarrow,
		panels,
		showDetail,
		toggleShowDetail,
		widths,
		setWidths
	};
}
