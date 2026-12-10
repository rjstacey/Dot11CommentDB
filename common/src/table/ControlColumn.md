# Control column components

The control-column components render row selection and optional row expansion controls. They are intended for use as the `headerRenderer` and `cellRenderer` of a table column.

The module exports four generic components:

* `SelectHeaderCell`: renders a header checkbox.
* `SelectExpandHeaderCell`: renders the header checkbox and an expand/collapse-all button.
* `SelectCell`: renders a checkbox for one row.
* `SelectExpandCell`: renders the row checkbox and an expand/collapse button.

## Shared props

The header components receive the standard `HeaderCellRendererProps` fields:

* `anchorEl`: Required by the header component. The custom-selector menu is portalled into this element.
* `label`: Optional header label. The control header does not display it directly.
* `dataKey`: The control column's data key.
* `column`: The control column definition.
* `selectors`: `AppTableDataSelectors` for the table data slice.
* `actions`: `AppTableDataActions` for the table data slice.

The cell components receive the standard `CellRendererProps` fields:

* `rowId`: Entity identifier for the rendered row.
* `rowIndex`: Index in the sorted and filtered row list.
* `rowData`: Entity data for the rendered row.
* `prevRowId`: Previous entity identifier, if one exists.
* `dataKey`: The control column's data key.
* `selectors`: `AppTableDataSelectors` for the table data slice.
* `actions`: `AppTableDataActions` for the table data slice.

## Header behavior

`ControlHeaderCell` reads:

* `selectors.selectSelected` to determine selected rows.
* `selectors.selectExpanded` to determine expanded rows.
* `selectors.selectSortedFilteredIds` to obtain the IDs of rows currently displayed in the table.

The checkbox is checked when every displayed row is selected. It becomes indeterminate when some, but not all, displayed rows are selected.

Selecting or clearing the header checkbox dispatches `actions.setSelected` with either the displayed IDs or an empty array.

When the expand-all variant is used, the button dispatches `actions.setExpanded` with either the displayed IDs or an empty array. Its caret indicates whether every displayed row is expanded.

The optional `customSelectorElement` prop renders a dropdown toggle beside the header checkbox. The dropdown menu is displayed through `createPortal` in `anchorEl`.

## Cell behavior

`ControlCell` reads `selectors.selectSelected` and `selectors.selectExpanded` for the table slice.

The checkbox dispatches `actions.setSelected` with the current selected IDs plus or minus `rowId`. The expand/collapse variant dispatches `actions.setExpanded` with the current expanded IDs plus or minus `rowId`.

Both controls stop click propagation so selecting or expanding a control cell does not also trigger table-row selection handling.
