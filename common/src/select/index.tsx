import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import Dropdown from "./Dropdown";
import MultiSelectItem from "./MultiSelectItem";
import SelectItem from "./SelectItem";
import Input from "./Input";

import debounce from "lodash.debounce";

import "./select.css";

const Content = (props: React.ComponentProps<"button">) => <button className="content" type="button" {...props} />;
const Loading = (props: React.ComponentProps<"div">) => <div className="loading" {...props} />;
const Clear = (props: React.ComponentProps<"button">) => (
	<button type="button" className="clear" aria-label="Clear selection" {...props} />
);
const Separator = (props: React.ComponentProps<"div">) => <div className="separator" {...props} />;
const Placeholder = (props: React.ComponentProps<"div">) => <div className="placeholder" {...props} />;
const NoData = ({ label }: { label: string }) => <div className="no-data">{label}</div>;

function defaultContentRenderer({ props, state, methods }: SelectRendererProps<ItemType>): React.ReactNode {
	const values = props.values;
	if (props.multi) {
		return values.map((item) =>
			props.multiSelectItemRenderer({
				item,
				props,
				state,
				methods
			})
		);
	} else if (values.length > 0) {
		return props.selectItemRenderer({
			item: values[0],
			props,
			state,
			methods
		});
	}
	return null;
}

const defaultAddItemRenderer = ({
	item,
	props
}: {
	item: ItemType;
} & SelectRendererProps<ItemType>): React.ReactNode => <span>{`Add "${item[props.labelField]}"`}</span>;

const defaultItemRenderer = ({
	item,
	props
}: {
	item: ItemType;
} & SelectRendererProps<ItemType>): React.ReactNode => <span>{item[props.labelField]}</span>;

async function defaultCreateOption({ props, state, methods }: SelectRendererProps<ItemType>) {
	return {
		[props.valueField]: state.search,
		[props.labelField]: state.search
	};
}

export type ItemType = Record<string, any>; //{ [key: string]: any} | {};

export type SelectRendererProps<T> = {
	props: SelectRequiredProps<T> & SelectDefaultProps<T>;
	state: SelectState<T>;
	methods: SelectMethods<T>;
};
export type SelectItemRendererProps<T> = {
	item: T;
} & SelectRendererProps<T>;

export type SelectInputRendererProps<T> = {
	inputRef: React.RefObject<HTMLInputElement | null>;
} & SelectRendererProps<T>;

export type SelectInternalProps<T> = SelectRequiredProps<T> & SelectDefaultProps<T>;

type SelectRequiredProps<T> = {
	values: T[];
	options: T[];

	id?: string;
	style?: React.CSSProperties;
	className?: string;
	dropdownClassName?: string;
	"aria-label"?: string;

	portal?: Element | null;

	dropdownWidth?: number;

	onClick?: React.MouseEventHandler;
	onFocus?: React.FocusEventHandler;
	onBlur?: React.FocusEventHandler;

	onChange?: (values: T[]) => void;

	isInvalid?: boolean;
};

type SelectDefaultProps<T> = {
	onChange: (values: T[]) => void;
	onRequestOpen: () => void;
	onRequestClose: () => void;

	placeholder: string;
	addPlaceholder: string;
	handle: boolean;
	loading: boolean;
	multi: boolean;
	create: boolean;
	clearable: boolean;
	searchable: boolean;
	backspaceDelete: boolean;
	readOnly: boolean;
	disabled: boolean;
	closeOnScroll: boolean;
	closeOnBlur: boolean;
	clearOnSelect: boolean;
	clearOnBlur: boolean;
	keepOpen: boolean;
	keepSelectedInList: boolean;

	labelField: keyof T;
	valueField: keyof T;
	searchBy: keyof T | (keyof T)[] | null;
	sortBy: keyof T | null;
	valuesEqual: (a: any, b: any) => boolean;

	separator: boolean;
	noDataLabel: string;
	dropdownGap: number;
	dropdownHeight: number;
	dropdownPosition: "bottom" | "top" | "auto";
	dropdownAlign: "left" | "right";
	estimatedItemHeight: number;

	createOption: (props: SelectRendererProps<T>) => Promise<T | undefined>;

	/* Select children */
	contentRenderer: (props: SelectRendererProps<T>) => React.ReactNode;

	/* Content children */
	selectItemRenderer: (props: SelectItemRendererProps<T>) => React.ReactNode;
	multiSelectItemRenderer: (props: SelectItemRendererProps<T>) => React.ReactNode;
	inputRenderer: (props: SelectInputRendererProps<T>) => React.ReactNode;

	/* Dropdown */
	dropdownRenderer: (props: SelectRendererProps<T>) => React.ReactNode;

	/* Dropdown children */
	extraRenderer: (props: SelectRendererProps<T>) => React.ReactNode;
	addItemRenderer: (props: SelectItemRendererProps<T>) => React.ReactNode;
	itemRenderer: (props: SelectItemRendererProps<T>) => React.ReactNode;
	noDataRenderer: (props: SelectRendererProps<T>) => React.ReactNode;
};

export type SelectState<T> = {
	listboxId: string;
	isOpen: boolean;
	search: string;
	selectBounds: DOMRect | null;
	cursor: number | null;
	searchResults: T[];
};

export type SelectMethods<T> = {
	open: () => void;
	close: () => void;
	addItem: (item: T) => void;
	addSearchItem: () => Promise<void>;
	toggleItem: (item: T) => void;
	removeItem: (item: T) => void;
	setSearch: (search: string) => void;
	getInputSize: () => number;
	isSelected: (item: T) => boolean;
	isDisabled: (item: T) => boolean;
	sort: (options: T[]) => T[];
	filter: (options: T[]) => T[];
	searchResults: () => T[];
};

function SelectInternal<T extends ItemType>(props: SelectInternalProps<T>) {
	const [isOpen, setIsOpen] = useState(props.keepOpen);
	const [search, setSearchState] = useState("");
	const [selectBounds, setSelectBounds] = useState<DOMRect | null>(null);
	const [cursor, setCursor] = useState<number | null>(null);
	const [searchResults, setSearchResults] = useState<T[]>(props.options);
	const generatedId = useId();
	const selectId = props.id || `select-${generatedId}`;
	const listboxId = `${selectId}-listbox`;

	useEffect(() => {
		setIsOpen(props.keepOpen);
	}, [props.keepOpen]);

	const selectRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const dropdownRef = useRef<HTMLDivElement>(null);
	const state: SelectState<T> = useMemo(
		() => ({ listboxId, isOpen, search, selectBounds, cursor, searchResults }),
		[listboxId, isOpen, search, selectBounds, cursor, searchResults]
	);

	const updateSelectBounds = useCallback(() => {
		if (!selectRef.current) return;
		setSelectBounds(selectRef.current.getBoundingClientRect());
	}, []);

	const debouncedUpdateSelectBounds = useMemo(() => debounce(updateSelectBounds), [updateSelectBounds]);
	const debouncedOnScrollRef = useRef<ReturnType<typeof debounce> | null>(null);

	const close = useCallback(() => {
		if (!isOpen || props.keepOpen) return;
		debouncedUpdateSelectBounds.cancel();
		debouncedOnScrollRef.current?.cancel();
		setIsOpen(false);
		setSearchState(props.clearOnBlur ? "" : search);
		setSearchResults(props.options);
		setCursor(null);
		props.onRequestClose?.();
	}, [isOpen, props, search, debouncedUpdateSelectBounds]);

	const onOutsideClick = useCallback(
		(event: MouseEvent) => {
			if (!isOpen) return;
			const target = event.target;
			if (!(target instanceof Element)) return;
			if (dropdownRef.current?.contains(target)) return;
			if (selectRef.current?.contains(target)) return;
			close();
		},
		[close, isOpen]
	);

	const onScroll = useCallback(() => {
		if (props.closeOnScroll) {
			close();
			return;
		}
		updateSelectBounds();
	}, [close, props.closeOnScroll, updateSelectBounds]);

	const debouncedOnScroll = useMemo(() => debounce(onScroll), [onScroll]);
	debouncedOnScrollRef.current = debouncedOnScroll;

	useEffect(() => {
		updateSelectBounds();
		return () => {
			debouncedUpdateSelectBounds.cancel();
			debouncedOnScroll.cancel();
		};
	}, [updateSelectBounds, debouncedUpdateSelectBounds, debouncedOnScroll]);

	useEffect(() => {
		if (!isOpen) return;
		window.addEventListener("resize", debouncedUpdateSelectBounds);
		document.addEventListener("scroll", debouncedOnScroll, true);
		document.addEventListener("click", onOutsideClick, true);
		return () => {
			window.removeEventListener("resize", debouncedUpdateSelectBounds);
			document.removeEventListener("scroll", debouncedOnScroll, true);
			document.removeEventListener("click", onOutsideClick, true);
		};
	}, [debouncedOnScroll, debouncedUpdateSelectBounds, isOpen, onOutsideClick]);

	const open = useCallback(() => {
		if (isOpen) return;
		updateSelectBounds();

		let nextCursor: number | null = null;
		if (!props.multi && props.values.length > 0) {
			const item = props.values[0];
			const index = searchResults.findIndex((option) => props.valuesEqual(item, option));
			if (index >= 0) nextCursor = index;
		}
		setIsOpen(true);
		setCursor(nextCursor);
		props.onRequestOpen?.();
	}, [isOpen, props, searchResults, updateSelectBounds]);

	const isSelected = useCallback(
		(item: ItemType) => props.values.some((selectedItem) => props.valuesEqual(selectedItem, item)),
		[props.values, props.valuesEqual]
	);

	const isDisabled = useCallback((item: T) => Boolean("disabled" in item && item.disabled), []);

	const sort = useCallback(
		(options: T[]) => {
			const { sortBy } = props;
			if (!sortBy) return options;
			return [...options].sort((a, b) => {
				const aValue = a[sortBy];
				const bValue = b[sortBy];
				if (aValue < bValue) return -1;
				if (aValue > bValue) return 1;
				return 0;
			});
		},
		[props.sortBy]
	);

	const filter = useCallback(
		(options: T[]) => {
			const searchBy = props.searchBy || props.labelField;
			const safeString = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
			const regexp = new RegExp(safeString, "i");
			return options.filter((item) =>
				Array.isArray(searchBy)
					? searchBy.reduce((result, key) => result || regexp.test(String(item[key as keyof T])), false)
					: regexp.test(String(item[searchBy as keyof T]))
			);
		},
		[props.searchBy, props.labelField, search]
	);

	const searchResultsFor = useCallback(
		(nextSearch: string) => {
			let options = [...props.options];
			if (!props.keepSelectedInList) options = options.filter((item) => !isSelected(item));

			const safeString = nextSearch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
			const regexp = new RegExp(safeString, "i");
			const searchBy = props.searchBy || props.labelField;
			options = options.filter((item) =>
				Array.isArray(searchBy)
					? searchBy.reduce((result, key) => result || regexp.test(String(item[key as keyof T])), false)
					: regexp.test(String(item[searchBy as keyof T]))
			);
			options = sort(options);
			if (props.create && nextSearch) {
				const newItem = {
					[props.valueField]: nextSearch,
					[props.labelField]: nextSearch
				};
				options = [newItem as T, ...options];
			}
			return options;
		},
		[props, isSelected, sort]
	);

	useEffect(() => {
		setSearchResults(searchResultsFor(search));
	}, [props.options, props.keepSelectedInList, props.create, props.values, search, searchResultsFor]);

	const addItem = useCallback(
		(item: T) => {
			let values: T[];
			if (props.multi) {
				values = isSelected(item)
					? props.values.filter((value) => !props.valuesEqual(value, item))
					: [...props.values, item];
			} else {
				values = [item];
				close();
			}
			props.onChange(values);
			if (props.clearOnSelect) {
				setSearchState("");
				setCursor(0);
			}
		},
		[close, isSelected, props]
	);

	const removeItem = useCallback(
		(item: T) => {
			const values = props.values.filter((valueItem) => !props.valuesEqual(valueItem, item));
			props.onChange(values);
		},
		[props]
	);

	const toggleItem = useCallback(
		(item: T) => {
			if (props.multi) {
				if (isSelected(item)) removeItem(item);
				else addItem(item);
			} else {
				addItem(item);
			}
		},
		[addItem, isSelected, props.multi, removeItem]
	);

	let methods: SelectMethods<T>;
	const addSearchItem = useCallback(async () => {
		const item = await props.createOption({ props, state, methods });
		if (item) addItem(item);
	}, [props, state, addItem]);

	const getInputSize = useCallback(() => {
		if (search) return search.length;
		if (props.values.length > 0) return props.addPlaceholder.length;
		return props.placeholder.length;
	}, [search, props]);

	const searchResultsMethod = useCallback(() => searchResults, [searchResults]);

	methods = useMemo(
		() => ({
			open,
			close,
			addItem,
			addSearchItem,
			toggleItem,
			removeItem,
			setSearch: (nextSearch: string) => {
				if (nextSearch && !isOpen) open();
				setSearchState(nextSearch);
				setCursor(0);
			},
			getInputSize,
			isSelected,
			isDisabled,
			sort,
			filter,
			searchResults: searchResultsMethod
		}),
		[
			open,
			close,
			addItem,
			addSearchItem,
			toggleItem,
			removeItem,
			isOpen,
			getInputSize,
			isSelected,
			isDisabled,
			sort,
			filter,
			searchResultsMethod
		]
	);

	const onClick: React.MouseEventHandler = (event) => {
		if (event.detail === 0) return;
		if (!props.disabled && !props.readOnly && !props.keepOpen) {
			event.preventDefault();
			if (isOpen) close();
			else open();
		}
		props.onClick?.(event);
	};

	const onFocus: React.FocusEventHandler = (event) => {
		if (inputRef.current && document.activeElement !== inputRef.current) inputRef.current.focus();
		props.onFocus?.(event);
	};

	const onBlur: React.FocusEventHandler = (event) => {
		if (props.closeOnBlur) close();
		props.onBlur?.(event);
	};

	const onKeyDown: React.KeyboardEventHandler = (event) => {
		const escape = event.key === "Escape";
		const enter = event.key === "Enter";
		const arrowUp = event.key === "ArrowUp";
		const arrowDown = event.key === "ArrowDown";
		const backspace = event.key === "Backspace";

		if (backspace && props.backspaceDelete && !search && props.values.length > 0) {
			removeItem(props.values[props.values.length - 1]);
		}

		if (!isOpen) {
			if (arrowDown || enter) {
				open();
				setCursor(0);
			}
			return;
		}

		if (escape && !props.keepOpen) close();

		if (enter) {
			const item = searchResults[cursor || 0];
			if (item && !isDisabled(item)) {
				if (props.create && state.search && cursor === 0) addSearchItem();
				else toggleItem(item);
			}
			event.preventDefault();
		}

		if (arrowDown || arrowUp) {
			let nextCursor = cursor;
			let wrap = 0;
			let item: T | undefined;
			do {
				if (nextCursor === null) {
					nextCursor = 0;
				} else if (arrowDown) {
					if (nextCursor === searchResults.length - 1) {
						nextCursor = 0;
						wrap++;
					} else nextCursor += 1;
				} else {
					if (nextCursor === 0) {
						nextCursor = searchResults.length - 1;
						wrap++;
					} else nextCursor -= 1;
				}
				item = searchResults[nextCursor];
			} while (item && isDisabled(item) && wrap < 2);
			setCursor(nextCursor);
		}
	};

	const clearAll: React.MouseEventHandler = (event) => {
		event.stopPropagation();
		props.onChange([]);
	};

	const renderDropdown = () => {
		const bounds = selectBounds;
		if (!bounds) return null;
		const style: Partial<React.CSSProperties> = {
			width: props.dropdownWidth || bounds.width
		};

		let className = "app-select-dropdown";
		if (props.dropdownClassName) className += ` ${props.dropdownClassName}`;

		const dropdownEl = (
			<div
				ref={dropdownRef}
				id={listboxId}
				role="listbox"
				className={className}
				style={style}
				onMouseDown={(event) => event.stopPropagation()}
			>
				{props.dropdownRenderer({ props, state, methods })}
			</div>
		);

		let position = props.dropdownPosition;
		let align = props.dropdownAlign;
		const height = props.dropdownHeight;
		const gap = props.dropdownGap;
		if (position === "auto") {
			const dropdownHeight = bounds.bottom + height + gap;
			position = dropdownHeight > window.innerHeight && dropdownHeight > bounds.top ? "top" : "bottom";
		}

		if (props.portal) {
			style.position = "fixed";
			if (align === "left") style.left = bounds.left - 1;
			else style.right = bounds.right - 1;
			if (position === "bottom") style.top = bounds.bottom + gap;
			else style.bottom = window.innerHeight - bounds.top + gap;
			return createPortal(dropdownEl, props.portal);
		}

		style.position = "absolute";
		if (align === "left") style.left = -1;
		else style.right = -1;
		if (position === "bottom") style.top = bounds.height + 2 + gap;
		else style.bottom = bounds.height + 2 + gap;
		return dropdownEl;
	};

	let cn = "app-select";
	if (props.handle) cn += " handle";
	if (props.disabled) cn += " disabled";
	if (props.readOnly) cn += " read-only";
	if (props.isInvalid) cn += " is-invalid";
	if (props.className) cn += ` ${props.className}`;

	let content = props.contentRenderer({ props, state, methods });
	if (!content && props.placeholder && !search) content = <Placeholder>{props.placeholder}</Placeholder>;

	return (
		<div
			ref={selectRef}
			style={props.style}
			className={cn}
			tabIndex={props.disabled || props.readOnly ? -1 : 0}
			aria-label={props["aria-label"]}
			aria-expanded={isOpen}
			aria-haspopup="listbox"
			aria-controls={isOpen ? listboxId : undefined}
			aria-activedescendant={isOpen && cursor !== null ? `${listboxId}-option-${cursor}` : undefined}
			aria-disabled={props.disabled}
			role="combobox"
			onClick={onClick}
			onKeyDown={onKeyDown}
			onFocus={onFocus}
			onBlur={onBlur}
		>
			<Content id={selectId} style={{ minWidth: `${Math.max(props.placeholder.length, state.search.length)}ch` }}>
				{!state.search && content}
				{!props.readOnly &&
					props.searchable &&
					props.inputRenderer({
						inputRef,
						props,
						state,
						methods
					})}
			</Content>
			{props.loading && <Loading />}
			{!props.readOnly && (
				<>
					{props.clearable && <Clear onClick={clearAll} />}
					{props.separator && <Separator />}
					{isOpen && renderDropdown()}
				</>
			)}
		</div>
	);
}

const selectDefaultProps = {
	onChange: () => undefined,
	onRequestOpen: () => undefined,
	onRequestClose: () => undefined,
	createOption: defaultCreateOption,
	placeholder: "Select...",
	addPlaceholder: "",
	handle: true,
	loading: false,
	multi: false,
	create: false,
	clearable: false,
	searchable: true,
	backspaceDelete: true,
	readOnly: false,
	disabled: false,
	closeOnScroll: false,
	closeOnBlur: false,
	clearOnSelect: true,
	clearOnBlur: true,
	keepOpen: false,
	keepSelectedInList: true,
	labelField: "label",
	valueField: "value",
	searchBy: null,
	sortBy: null,
	valuesEqual: (a: any, b: any) => a === b,
	separator: false,
	noDataLabel: "No data",
	dropdownGap: 5,
	dropdownHeight: 300,
	dropdownPosition: "bottom",
	dropdownAlign: "left",
	estimatedItemHeight: 34.67,
	contentRenderer: defaultContentRenderer,
	selectItemRenderer: (props: SelectItemRendererProps<ItemType>) => <SelectItem {...props} />,
	multiSelectItemRenderer: (props: SelectItemRendererProps<ItemType>) => <MultiSelectItem {...props} />,
	inputRenderer: (props: SelectInputRendererProps<ItemType>) => <Input {...props} />,
	dropdownRenderer: (props: SelectRendererProps<ItemType>) => <Dropdown {...props} />,
	extraRenderer: () => null,
	addItemRenderer: defaultAddItemRenderer,
	itemRenderer: defaultItemRenderer,
	noDataRenderer: ({ props }: SelectRendererProps<ItemType>) => <NoData label={props.noDataLabel} />
} satisfies SelectDefaultProps<ItemType>;

export type SelectProps<T extends ItemType> = Omit<SelectRequiredProps<T>, "onChange"> &
	Partial<SelectDefaultProps<T>> & { onChange?: (values: T[]) => void };

export const Select = <T extends ItemType>(props: SelectProps<T>) => {
	const definedProps = Object.fromEntries(
		Object.entries(props).filter(([, value]) => value !== undefined)
	) as SelectProps<T>;
	const internalProps = {
		...selectDefaultProps,
		...definedProps,
		onChange: props.onChange ?? selectDefaultProps.onChange
	} as SelectInternalProps<T>;
	return <SelectInternal<T> {...internalProps} />;
};
