# Header cell

`AppTableHeaderCell` renders a table header label and, when sorting or filtering is available for the field, a dropdown containing sort and filter controls.

It is the default header renderer used by `AppTable`. A custom `headerRenderer` can still use the same selector/action props and provide a specialized header UI.

## Component props

The component uses `HeaderCellRendererProps`:

| Prop | Type | Description |
| --- | --- | --- |
| `label` | `ReactNode` | Label displayed in the header. |
| `dataKey` | `string` | Field key used for sorting and filtering. |
| `column` | `ColumnProperties & ChangeableColumnProperties` | Column definition and current width/visibility configuration. |
| `anchorEl` | `HTMLElement \| null` | Relative-position element used as the dropdown portal anchor. |
| `selectors` | `AppTableDataSelectors` | Table data selectors. |
| `actions` | `AppTableDataActions` | Table data actions. |

`AppTableHeaderCell` also accepts optional `className`, `style`, and `customFilterElement` props.

The dropdown is rendered only when `anchorEl` is available and sort or filter configuration exists for `dataKey`.

## Sorting

A field is sortable when `selectors.selectSort(state, dataKey)` exists.

The dropdown renders ascending and descending buttons using `direction` and `type` from the sort configuration. Clicking the active direction clears the field's sort; clicking the other direction sets it.

The action is:

```ts
actions.setSortDirection({ dataKey, direction })
```

`direction` is `NONE`, `ASC`, or `DESC`. Sorting can be applied to multiple fields. A field is removed from sort priority when set to `NONE`; otherwise it is moved to the front of the priority list.

Sort types include string, numeric, clause, and date comparisons.

## Filtering

A field is filterable when `selectors.selectFilter(state, dataKey)` exists.

The dropdown provides:

* A `Selected` button that replaces the filter with the values of currently selected rows.
* A `Clear` button that clears the column filter comparisons.
* A custom filter element supplied by `customFilterElement`.
* Date controls for fields with the `DATE` field type.
* A virtualized list of exact and generated filter options.

### Exact, blank, and comparison filters

Filter options are derived from field `options` when supplied, or from unique values in the entity rows otherwise. Exact value choices use equality comparisons.

Fields containing `null` or empty-string values provide:

* `Blank`
* `Not (Blank)`

Numeric search supports `>`, `<`, `>=`, and `<=`. Date fields expose after/before controls in `DateFilter`.

### Contains and regex search

The search box accepts contains text. Pressing Enter with a contains or regex item adds it to the filter.

To create a regular-expression filter, enter a value in `/pattern/flags` form. Invalid expressions are ignored.

Contains and regex items appear above exact-match options. While searching, exact-match choices are filtered to matching labels. If the field is sorted, exact-match choices follow the configured sort order.

Pressing `/` in an empty search field inserts `//` and positions the cursor between the slashes.

## Filter actions

Filtering uses the supplied data-slice actions:

* `setFilter({ dataKey, comps })` replaces the field filter.
* `addFilter({ dataKey, value, operation })` adds a filter comparison.
* `removeFilter({ dataKey, value, operation })` removes a filter comparison.

Filter comparisons are combined within a column with OR semantics. Separate column filters are combined by filtering the row set in turn.
