import { useState, useEffect, useRef } from "react";
import { UndoRedo } from "./UndoRedo";
import { TextBlockGroup } from "./TextBlockGroup";
import { TextFormatGroup } from "./TextFormatGroup";
import cx from "clsx";

import "./toolbar.css";

type Size = "sm" | "md" | "lg";
const breakpointSmall = 525;
const breakpointMedium = 625;

export function Toolbar({ className, ...props }: React.ComponentProps<"div">) {
	const containerRef = useRef<HTMLDivElement>(null);
	const [size, setSize] = useState<Size>("lg");

	useEffect(() => {
		const toolbar = containerRef.current;
		const el = toolbar?.parentElement;
		if (!toolbar || !el) return;
		const ro = new ResizeObserver(() => {
			const styles = getComputedStyle(toolbar);
			const inlineSize = toolbar.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
			if (inlineSize <= 0) return;
			let size: Size = "lg";
			if (inlineSize <= breakpointSmall) size = "sm";
			else if (inlineSize <= breakpointMedium) size = "md";
			setSize(size);
		});
		ro.observe(el);
		ro.observe(toolbar);
		return () => ro.disconnect();
	}, []);

	return (
		<div
			ref={containerRef}
			className={cx("editor-toolbar", className)}
			onMouseDown={(e) => {
				e.preventDefault();
			}}
			{...props}
		>
			<UndoRedo />
			<TextFormatGroup size={size} />
			<TextBlockGroup size={size} />
		</div>
	);
}
