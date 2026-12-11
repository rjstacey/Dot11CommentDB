import type { SelectItemRendererProps, ItemType } from ".";

const Clear = (props: React.ComponentProps<"button">) => (
	<button
		type="button"
		className="multi-item-clear"
		aria-label="Remove selected item"
		{...props}
	/>
);

const MultiSelectItem = ({
	item,
	props,
	methods,
}: SelectItemRendererProps<ItemType>) => {
	const remove = (event: React.MouseEvent) => {
		event.stopPropagation();
		methods.removeItem(item);
	};

	return (
		<div
			role="listitem"
			//direction={props.direction}
			className="multi-item"
			key={"" + item[props.valueField] + item[props.labelField]}
		>
			<span className="dropdown-select-multi-item-label">
				{item[props.labelField]}
			</span>
			{!props.readOnly && <Clear onClick={remove} />}
		</div>
	);
};

export default MultiSelectItem;
