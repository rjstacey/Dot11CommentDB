import { useEffect } from "react";
import { Button, ButtonGroup, Dropdown, DropdownButton, Spinner, SplitButton } from "react-bootstrap";

import CommentsImport from "./CommentsImport";
import CommentsExport from "./CommentsExport";
import CommentsCopy from "./CommentsCopy";

import { useAppSelector } from "@/store/hooks";
import { selectCommentsState, selectCommentsAccess, AccessLevel } from "@/store/comments";
import { selectIsOnline } from "@/store/offline";
import { useCommentsLayout, type Layout, layoutOptions } from "@/hooks/commentsLayout";

import ProjectBallotSelector from "@/components/ProjectBallotSelector";
import { CommentsListColumnSelector } from "../list";
import { refresh } from "../loader";

function LayoutIcon({ layout }: { layout: Layout }) {
	const items = layout.split("-");
	let padding = "2px 4px";
	if (items.length === 1) padding = "2px 12px";
	if (items.length === 2) padding = "2px 6px";
	return (
		<div
			style={{
				display: "inline-flex",
				flexDirection: "row",
				flexWrap: "nowrap",
				border: "2px solid currentColor",
				borderRadius: 2
			}}
		>
			{items.map((item, index) => {
				const icon =
					item === "list" ? "bi-layout-three-columns" : item === "detail" ? "bi-body-text" : "bi-file-pdf";
				const style: React.CSSProperties = {
					padding,
					borderLeft: index > 0 ? "2px solid currentColor" : undefined
				};
				return (
					<div key={item} style={style}>
						<i className={icon} />
					</div>
				);
			})}
		</div>
	);
}

function LayoutItem({
	layout,
	keyToSelect,
	...props
}: { layout: Layout; keyToSelect: number } & React.ComponentProps<typeof Dropdown.Item>) {
	return (
		<Dropdown.Item className="d-flex align-items-center justify-content-between gap-3" eventKey={layout} {...props}>
			<span style={{ marginRight: "auto" }}>{layout}</span>
			<LayoutIcon layout={layout} />
			<i>{"Ctrl+" + keyToSelect}</i>
		</Dropdown.Item>
	);
}

function CommentsLayoutSelector() {
	const { layout, prevLayout, toLayout } = useCommentsLayout();

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (!event.ctrlKey || event.altKey || event.metaKey) return;
			const selectedLayout = layoutOptions[Number(event.key) - 1];
			if (!selectedLayout) return;
			event.preventDefault();
			toLayout(selectedLayout);
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [toLayout]);

	return (
		<DropdownButton
			as={ButtonGroup}
			variant="outline-primary"
			title={<LayoutIcon key={layout} layout={layout} />}
			align="end"
			onSelect={toLayout}
			onDoubleClick={() => toLayout(prevLayout)}
		>
			{layoutOptions.map((o, i) => (
				<LayoutItem key={o} layout={o} keyToSelect={i + 1} active={layout === o} />
			))}
		</DropdownButton>
	);
}

function CommentsLayoutGroup2() {
	return (
		<div className="d-flex align-items-center gap-2">
			<CommentsListColumnSelector />
			<CommentsLayoutSelector />
		</div>
	);
}

function CommentsLayoutGroup() {
	const { panels, toLayout } = useCommentsLayout();
	const isSplit = panels.length > 1;
	const toggleSplit = () => toLayout(isSplit ? ["list"] : ["list", "detail"]);
	return (
		<div className="d-flex align-items-center gap-2">
			<CommentsListColumnSelector />
			<Button
				variant="outline-secondary"
				title={isSplit ? "Hide detail" : "Show detail"}
				aria-label={isSplit ? "Hide detail" : "Show detail"}
				aria-pressed={isSplit}
				active={isSplit}
				onClick={toggleSplit}
			>
				<i className="bi-book me-1" />
				{"Detail"}
			</Button>
		</div>
	);
}

export function CommentsActions() {
	const isOnline = useAppSelector(selectIsOnline);
	const access = useAppSelector(selectCommentsAccess);
	const { loading } = useAppSelector(selectCommentsState);
	const { panels } = useCommentsLayout();

	// If the comment list is not present, don't render actions
	if (!panels.includes("list")) return null;

	return (
		<div className="d-flex w-100 justify-content-between align-items-center">
			<ProjectBallotSelector />

			<CommentsLayoutGroup />

			<div className="d-flex align-items-center gap-2">
				<Spinner hidden={!loading} />

				{access >= AccessLevel.rw && (
					<>
						<CommentsImport disabled={!isOnline} />
						<CommentsExport disabled={!isOnline} />
					</>
				)}
				<CommentsCopy />
				<Button
					variant="outline-secondary"
					className="bi-arrow-repeat"
					title="Refresh"
					disabled={!isOnline}
					onClick={refresh}
				/>
			</div>
		</div>
	);
}
