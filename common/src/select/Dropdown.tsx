import { useRef, useState, useEffect, useCallback } from "react";
import { List, useListRef, type RowComponentProps } from "react-window";
import type { SelectRendererProps, ItemType } from ".";

/* ItemWrapper measures and sets the height of the item */
function ItemWrapper<T extends ItemType>({
	index,
	style,
	options,
	setRowHeight,
	props,
	state,
	methods
}: RowComponentProps<
	{
		options: T[];
		setRowHeight: (item: T, height: number) => void;
	} & SelectRendererProps<T>
>) {
	const ref = useRef<HTMLDivElement>(null);
	const item = options[index];

	useEffect(() => {
		if (ref.current) {
			const bounds = ref.current.getBoundingClientRect();
			const height = Math.round(bounds.height * 100) / 100;
			if (style.height !== height) {
				console.log("new height:", style.height, height);
				setRowHeight(item, height);
			}
		}
	}, [item, style.height]);

	const isSelected = methods.isSelected(item);
	const isDisabled = methods.isDisabled(item);
	const isActive = state.cursor === index;
	const isNew = props.create && state.search && index === 0;

	let className = "item";
	if (isNew) className += " new";
	if (isActive) className += " active";
	if (isSelected) className += " selected";
	if (isDisabled) className += " disabled";

	const toggleItem = isNew ? () => methods.addSearchItem() : () => methods.toggleItem(item);

	return (
		<div style={style}>
			<div
				ref={ref}
				id={`${state.listboxId}-option-${index}`}
				className={className}
				onClick={isDisabled ? undefined : toggleItem}
				role="option"
				aria-selected={isSelected}
				aria-disabled={isDisabled}
				aria-label={item[props.labelField]}
			>
				{isNew
					? props.addItemRenderer({
							item,
							props,
							state,
							methods
						})
					: props.itemRenderer({
							item,
							props,
							state,
							methods
						})}
			</div>
		</div>
	);
}

function Dropdown<T extends ItemType>({ props, state, methods }: SelectRendererProps<T>) {
	const listRef = useListRef(null);
	const [heights, setHeights] = useState<Map<string, number>>(new Map());

	const getItemKey = useCallback(
		(item: T) => {
			const value = item[props.valueField];
			const label = item[props.labelField];
			return `${String(value)}\u0000${String(label)}`;
		},
		[props.labelField, props.valueField]
	);

	const setRowHeight = useCallback(
		(item: T, height: number) => {
			const key = getItemKey(item);
			setHeights((current) => {
				if (current.get(key) === height) return current;
				const next = new Map(current);
				next.set(key, height);
				return next;
			});
		},
		[getItemKey]
	);

	const options = methods.searchResults();

	const getRowHeight = useCallback(
		(index: number) => {
			const item = options[index];
			return item ? heights.get(getItemKey(item)) || props.estimatedItemHeight : props.estimatedItemHeight;
		},
		[getItemKey, heights, options, props.estimatedItemHeight]
	);

	useEffect(() => {
		if (state.cursor !== null) {
			listRef.current?.scrollToRow({ index: state.cursor });
		}
	}, [state.cursor]);

	const style = props.dropdownHeight ? { maxHeight: props.dropdownHeight } : undefined;

	return (
		<>
			{props.extraRenderer({ props, state, methods })}
			{options.length === 0 ? (
				props.noDataRenderer({ props, state, methods })
			) : (
				<List
					listRef={listRef}
					rowComponent={ItemWrapper}
					rowProps={{
						options,
						setRowHeight,
						props,
						state,
						methods
					}}
					rowCount={options.length}
					rowHeight={getRowHeight}
					onMouseDown={(e) => e.preventDefault()} // prevent input element losing focus
					style={style}
				/>
			)}
		</>
	);
}

export default Dropdown;
