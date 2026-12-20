import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import isEqual from "lodash.isequal";
import { createSelector } from "@reduxjs/toolkit";

import type { RootState, AppThunk } from "@/store";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCommentEntities, selectCommentsState, setUiProperties } from "@/store/comments";

export const panelKeys = ["list", "detail", "pdf"] as const;
export type PanelKey = (typeof panelKeys)[number];

export const layoutOptions = [
	"list",
	"detail",
	"pdf",
	"list-detail",
	"list-pdf",
	"detail-pdf",
	"list-detail-pdf",
	"list-pdf-detail"
] as const;
export type Layout = (typeof layoutOptions)[number];

export const setCommentsLayout =
	(layout: string | null): AppThunk =>
	async (dispatch, getState) => {
		if (layout !== null && !layoutOptions.includes(layout as Layout)) {
			console.warn(`Invalid layout "${layout}", falling back to default layout.`);
			layout = layoutOptions[0];
		}
		const prevLayout = selectCommentsLayout(getState());
		dispatch(setUiProperties({ layout, prevLayout }));
	};

export const selectCommentsLayout = (state: RootState): Layout => {
	const { layout } = selectCommentsState(state).ui;
	return layout || layoutOptions[0];
};

export const selectCommentsPrevLayout = (state: RootState): Layout => {
	const { prevLayout } = selectCommentsState(state).ui;
	return prevLayout || layoutOptions[0];
};

export const selectCommentsSearch = createSelector(
	(state: RootState) => selectCommentsState(state).selected,
	selectCommentEntities,
	selectCommentsLayout,
	(selected, entities, layout) => {
		const searchParams = new URLSearchParams();
		searchParams.append("layout", layout);
		selected
			.map((id) => {
				const entity = entities[id];
				return entity ? entity.CID : null;
			})
			.forEach((cid) => {
				if (cid) searchParams.append("cid", cid);
			});
		return searchParams.toString();
	}
);

const setCommentsPannelsState = (panelsState: { [x: string]: Record<string, number> }) =>
	setUiProperties({ panelsState });

const selectCommentsPanelsState = (state: RootState) => {
	const panelsState: { [x: string]: Record<string, number> } = selectCommentsState(state).ui.panelsState || {};
	return panelsState;
};

const updateCommentsPanelWidths =
	(layout: string, widths: Record<string, number>): AppThunk =>
	async (dispatch, getState) => {
		const panelsState = selectCommentsPanelsState(getState());
		dispatch(setCommentsPannelsState({ ...panelsState, [layout]: widths }));
	};

export function useCommentsLayout() {
	const dispatch = useAppDispatch();
	const [, setSearchParams] = useSearchParams();
	const s = useRef(setSearchParams);
	s.current = setSearchParams; // stable reference since setSearchParams changes with navigation

	const layout = useAppSelector(selectCommentsLayout);
	const panels = useMemo(() => layout.split("-") as PanelKey[], [layout]);
	const prevLayout = useAppSelector(selectCommentsPrevLayout);
	const entities = useAppSelector(selectCommentEntities);

	// Set panel widths
	const widths = useAppSelector((state) => selectCommentsPanelsState(state)[layout] ?? {}, isEqual);
	const setWidths = useCallback(
		(widths: Record<string, number>) => dispatch(updateCommentsPanelWidths(layout, widths)),
		[layout, dispatch]
	);

	// Navigate to new layout
	const toLayout = useCallback((layout: string | PanelKey[] | null) => {
		if (Array.isArray(layout)) layout = layout.join("-");
		if (layout !== null && !layoutOptions.includes(layout as Layout)) {
			console.warn(`Invalid layout "${layout}", falling back to default layout.`);
			layout = layoutOptions[0];
		}
		s.current((searchParams) => {
			if (layout) searchParams.set("layout", layout);
			else searchParams.delete("layout");
			return searchParams;
		});
	}, []);

	// Navigate to new selected
	const toSelected = useCallback(
		(selected: (string | number)[]) => {
			s.current((searchParams) => {
				searchParams.delete("cid");
				selected
					.map((id) => {
						const entity = entities[id];
						return entity ? entity.CID : null;
					})
					.forEach((cid) => {
						if (cid) searchParams.append("cid", cid);
					});
				return searchParams;
			});
			return () => {};
		},
		[entities]
	);

	// Media query to determine if the viewport is narrow
	const [isNarrow, setIsNarrow] = useState(false);
	useEffect(() => {
		const watch = window.matchMedia("(max-width: 900px)");
		setIsNarrow(watch.matches);
		const handler = (e: MediaQueryListEvent) => {
			const isNarrow = e.matches;
			setIsNarrow(isNarrow);
			// If it transitions to narrow, switch to list view
			if (isNarrow) toLayout("list");
		};
		watch.addEventListener("change", handler);
		return () => watch.removeEventListener("change", handler);
	}, [toLayout]);

	// Toggle show details panel
	const showDetail = isNarrow ? panels[0] !== "list" : panels.length > 1;
	function toggleShowDetail() {
		if (showDetail) {
			toLayout(["list"]);
		} else {
			const prevPanels = prevLayout.split("-") as PanelKey[];
			const panel = prevPanels.find((p) => p !== "list") || "detail";
			if (isNarrow) {
				toLayout([panel]);
			} else {
				toLayout(["list", panel]);
			}
		}
	}

	// Toggle detail to full screen
	let isFullscreen: boolean;
	let toggleFullscreen: () => void;
	if (isNarrow) {
		isFullscreen = showDetail;
		toggleFullscreen = toggleShowDetail;
	} else {
		isFullscreen = panels.length === 1 && panels[0] !== "list";
		toggleFullscreen = () => {
			if (isFullscreen) {
				toLayout(["list", panels[0]]);
			} else {
				toLayout([panels[1]]);
			}
		};
	}

	// Toggle show PDF
	const showPdf = panels.includes("pdf");
	function toggleShowPdf() {
		const i = panels.findIndex((p) => p === "pdf" || p === "detail");
		if (i >= 0) {
			const newPanels = [...panels];
			newPanels[i] = newPanels[i] === "pdf" ? "detail" : "pdf";
			toLayout(newPanels);
		}
	}

	return {
		layout,
		prevLayout,
		panels,
		widths,
		setWidths,
		toLayout,
		toSelected,
		isNarrow,
		isFullscreen,
		toggleFullscreen,
		showDetail,
		toggleShowDetail,
		showPdf,
		toggleShowPdf
	};
}
