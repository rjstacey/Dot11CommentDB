import { Spinner, Button } from "react-bootstrap";
import { TableColumnSelector } from "@802tools/common";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectIsOnline } from "@/store/offline";
import { loadMoreEpolls, selectEpollsState, epollsSelectors, epollsActions } from "@/store/epolls";
import { useEpollsLayout } from "@/hooks/epollsLayout";

import { ShowDetailButton } from "@/components/ShowDetailButton";
import { BallotsSubmenu } from "../ballots/submenu";
import { tableColumns } from "./tableColumns";
import { refresh } from "./loader";

export function EpollsActions() {
	const dispatch = useAppDispatch();
	const { loading } = useAppSelector(selectEpollsState);
	const isOnline = useAppSelector(selectIsOnline);
	const { isNarrow, showDetail, toggleShowDetail } = useEpollsLayout();

	return (
		<div className="d-flex w-100 align-items-center gap-2 p-2">
			<BallotsSubmenu />
			<div className="d-flex align-items-center gap-2 ms-auto">
				<TableColumnSelector columns={tableColumns} selectors={epollsSelectors} actions={epollsActions} />
				<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
			</div>
			<div className="d-flex align-items-center gap-2 ms-auto">
				<Spinner hidden={!loading} />
				<Button
					variant="outline-secondary"
					title="Load more ePolls"
					aria-label="Load more ePolls"
					onClick={() => dispatch(loadMoreEpolls())}
					disabled={loading || !isOnline}
					className="bi-chevron-double-down"
				>
					<span className="d-none-narrow">{" Load More"}</span>
				</Button>
				<Button
					variant="outline-secondary"
					className="bi-arrow-repeat"
					name="refresh"
					title="Refresh"
					aria-label="Refresh"
					onClick={refresh}
					disabled={loading || !isOnline}
				/>
			</div>
		</div>
	);
}
