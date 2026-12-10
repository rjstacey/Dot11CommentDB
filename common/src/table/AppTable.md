# AppTable

`AppTable` renders an entity-based data table using `react-window`. It virtualizes rows and reads data, selection, sorting, filtering, expansion, loading state, and table configuration through Redux selector and action objects supplied by the caller.

## Component props

`AppTable` is generic over the application state `S`, row entity `T1`, derived row entity `T2`, and entity identifier `Id`.

| Prop | Type | Description |
| --- | --- | --- |
| `columns` | `ColumnProperties<S, T1, T2, Id>[]` | Column definitions. Required. |
| `headerHeight` | `number` | Header height declared by the component API. Currently not consumed by the implementation. |
| `estimatedRowHeight` | `number` | Base row height plus `gutterSize`, used for collapsed or unmeasured rows. Required. |
| `selectors` | `AppTableDataSelectors<S, T1, T2, Id>` | Selectors for entity state, sorted/filtered IDs, selection, expansion, loading, fields, and table configuration. Required. |
| `actions` | `AppTableDataActions<T1, Id>` | Redux actions for selection, table configuration, and column changes. Required. |
| `rowGetter` | `RowGetter<T2, Id>` | Optional function that derives row data from entity state. |
| `measureRowHeight` | `boolean` | Measure expanded row content and maintain an observed height. Defaults to `false`. |
| `gutterSize` | `number` | Vertical space reserved below each row. Defaults to `5`. |
| `defaultTablesConfig` | `TablesConfig` | Initial table configuration keyed by table view name. |
| `fixed` | `boolean` | Optional legacy prop. Table layout uses `tableConfig.fixed` from the Redux UI state instead. |
| `fitWidth` | `boolean` | Optional legacy prop. It is not consumed by the current implementation. |

## Columns

Each column has the following shape:

| Property | Type | Description |
| --- | --- | --- |
| `key` | `string` | Unique data key and Redux table-column key. |
| `label` | `ReactNode` | Default header label. |
| `width` | `number` | Default column width. |
| `flexGrow` | `number` | Flex grow value when the table is not fixed. |
| `flexShrink` | `number` | Flex shrink value when the table is not fixed. |
| `dropdownWidth` | `number` | Width used by the header filter/sort dropdown. |
| `dataRenderer` | `(value: any) => any` | Formats a default cell value. |
| `headerRenderer` | `(props: HeaderCellRendererProps) => ReactNode` | Optional custom header renderer. |
| `cellRenderer` | `(props: CellRendererProps) => ReactNode` | Optional custom cell renderer. |

### Header renderer props

```ts
{
	label?: React.ReactNode;
	dataKey: string;
	column: ColumnProperties & ChangeableColumnProperties;
	anchorEl: HTMLElement | null;
	selectors: AppTableDataSelectors;
	actions: AppTableDataActions;
}
```

The default header renderer displays `label` and, when sorting or filtering is configured for the column, provides sort/filter controls.

### Cell renderer props

```ts
{
	dataKey: string;
	rowIndex: number;
	rowId: Id;
	rowData: T2;
	prevRowId: Id | undefined;
}
```

When `cellRenderer` is omitted, the table obtains the cell value with `getField(rowData, dataKey)`, then applies `dataRenderer` if supplied.

## Row data

By default, row data comes from `entities[rowId]`, where `rowId` is read from the sorted and filtered ID list.

A custom `rowGetter` receives:

```ts
{
	rowIndex: number;
	rowId: Id;
	entities: Record<Id, T2>;
	ids: Id[];
}
```

It should return the data object rendered for that row.

## Selection and expansion

A selected row is highlighted. Selection behavior is:

* Click selects only the clicked row.
* Ctrl-click or Meta-click toggles a row in the selection.
* Shift-click extends selection between the last selected ID and the clicked ID.
* Home and End move selection to the first or last row.
* Arrow Up and Arrow Down move selection to the previous or next row and scroll it into view.
* Ctrl-A or Meta-A selects every row.

The table dispatches `actions.setSelected(ids)` when selection changes.

A row listed in `expanded` is rendered with content-based height when `measureRowHeight` is enabled or when the row is explicitly expanded. Without expansion or measurement, row height is `estimatedRowHeight + gutterSize`.

## Redux state

`createAppTableDataSlice` supplies the table data slice. `AppTableDataState` includes:

* An entity adapter state containing `ids` and `entities`.
* `loading` and `valid` load state.
* Selected, expanded, filter, and sort state.
* UI state containing `ui.tableConfig` and `ui.panelsConfig`.

The caller provides `selectors` and `actions` rather than a dataset name. The component reads selectors including:

* `selectState`
* `selectSortedFilteredIds`
* `selectEntities`
* `selectTableConfig`
* `getField`

It dispatches table actions such as `setSelected`, `setTableConfig`, `adjustTableColumnWidth`, `setTableColumnShown`, and `toggleTableFixed`.

## Table configuration

`ui.tableConfig` has the following shape:

```ts
{
	fixed: boolean;
	columns: {
		[columnKey: string]: {
			width: number;
			shown: boolean;
			unselectable?: boolean;
		};
	};
}
```

`fixed` determines whether columns use fixed widths or flex sizing. A table's configuration is initialized from `defaultTablesConfig`, its column definitions, and the current Redux table configuration. Changes to visible columns and widths are persisted through the supplied actions.

