import { cloneElement, useRef } from "react";
import { Button } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import clsx from "clsx";

import type { AppTableDataSelectors, AppTableDataActions } from "../store/appTableData";

import ColumnResizer, { DraggableEventHandler } from "./ColumnResizer";

import "./SplitPanel.css";

export function SplitPanelButton({
	title,
	selectors,
	actions
}: {
	title?: string;
	selectors: AppTableDataSelectors;
	actions: AppTableDataActions;
}) {
	const dispatch = useDispatch();
	const { isSplit } = useSelector(selectors.selectPanelConfig);
	const toggleIsSplit = () => dispatch(actions.setPanelIsSplit({ isSplit: !isSplit }));

	return (
		<Button
			variant="outline-secondary"
			title={title || (isSplit ? "Hide detail" : "Show detail")}
			aria-label={title || (isSplit ? "Hide detail" : "Show detail")}
			aria-pressed={isSplit}
			active={isSplit}
			onClick={toggleIsSplit}
			className="split-panel-button"
		>
			<i className="split-panel-wide-icon bi-layout-split me-1" aria-hidden="true" />
			<i
				className={clsx("split-panel-compact-icon", isSplit ? "bi-zoom-out" : "bi-zoom-in")}
				aria-hidden="true"
			/>
			<span className="toggle-label me-1">{"Detail"}</span>
		</Button>
	);
}

interface PanelProps extends React.HTMLProps<HTMLDivElement> {
	children?: React.ReactNode;
}

export const Panel2 = ({ children, ...otherProps }: PanelProps) => <div {...otherProps}>{children}</div>;

export function SplitPanel({
	style,
	selectors,
	actions,
	children,
	...otherProps
}: {
	style?: React.CSSProperties;
	className?: string;
	selectors: AppTableDataSelectors;
	actions: AppTableDataActions;
	children: [React.ReactElement<PanelProps>, React.ReactElement<PanelProps>];
}) {
	const dispatch = useDispatch();
	const ref = useRef<HTMLDivElement>(null);
	let { isSplit, width } = useSelector(selectors.selectPanelConfig);
	const setPanelWidth = (width: number) => dispatch(actions.setPanelWidth({ width }));

	let content;
	if (isSplit) {
		if (typeof width !== "number" || isNaN(width) || width < 0 || width > 1) width = 0.5;
		const leftStyle = {
			...children[0].props.style,
			flex: `${width * 100}%`,
			overflow: "hidden"
		};
		const rightStyle = {
			...children[1].props.style,
			flex: `${(1 - width) * 100}%`,
			overflow: "hidden"
		};
		const onDrag: DraggableEventHandler = (event, { x, deltaX }) => {
			const b = (ref.current as HTMLDivElement).getBoundingClientRect(); // only called after ref established
			setPanelWidth((x - b.x) / (b.width - 5));
		};
		content = (
			<>
				{cloneElement(children[0], {
					className: clsx(children[0].props.className, "split-panel-main"),
					style: leftStyle
				})}
				<ColumnResizer className="split-panel-resizer" onDrag={onDrag} />
				{cloneElement(children[1], {
					className: clsx(children[1].props.className, "split-panel-detail"),
					style: rightStyle
				})}
			</>
		);
	} else {
		const leftStyle = {
			...children[0].props.style,
			flex: "100%",
			overflow: "hidden"
		};
		content = cloneElement(children[0], { style: leftStyle });
	}

	return (
		<div
			ref={ref}
			style={{
				display: "flex",
				flex: 1,
				width: "100%",
				overflow: "hidden",
				...style
			}}
			{...otherProps}
		>
			{content}
		</div>
	);
}

export default SplitPanel;
