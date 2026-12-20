import { Button } from "react-bootstrap";

import { TableColumnSelector } from "@802tools/common";

import { useAppSelector } from "@/store/hooks";
import { selectBallotsState, ballotsSelectors, ballotsActions } from "@/store/ballots";
import { useBallotsLayout } from "@/hooks/ballotsLayout";

import { ShowDetailButton } from "@/components/ShowDetailButton";
import { BallotsSubmenu } from "./submenu";
import { tableColumns, quickSelect } from "./tableColumns";
import { refresh } from "./loader";

export function BallotsActions() {
	const { isNarrow, showDetail, toggleShowDetail } = useBallotsLayout();
	const { loading } = useAppSelector(selectBallotsState);

	return (
		<div className="d-flex w-100 justify-content-between align-items-center gap-2 m-2">
			<div className="d-flex align-items-center gap-2">
				<BallotsSubmenu />
			</div>
			<div className="d-flex align-items-center gap-2">
				<TableColumnSelector
					columns={tableColumns}
					selectors={ballotsSelectors}
					actions={ballotsActions}
					quickSelect={quickSelect}
				/>
				<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
			</div>
			<div className="d-flex align-items-center gap-2">
				<Button
					variant="outline-secondary"
					className="bi-arrow-repeat"
					title="Refresh"
					aria-label="Refresh"
					onClick={refresh}
					disabled={loading}
				/>
			</div>
		</div>
	);
}
