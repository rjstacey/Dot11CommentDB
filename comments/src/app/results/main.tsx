import { useMemo, useEffect } from "react";
import { AppTable, ShowFilters } from "@802tools/common";
import { Panels, Panel } from "@/components/panels";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
	fields,
	selectResultsBallot_id,
	resultsSelectors,
	resultsActions,
	setTableColumnsShown,
	selectResultsAccess,
	AccessLevel
} from "@/store/results";
import { useResultsLayout } from "@/hooks/resultsLayout";
import { selectBallot, BallotType } from "@/store/ballots";

import { ResultsDetail } from "./detail";
import { tableColumns, getDefaultTablesConfig } from "./tableColumns";

function updateTableConfigAction(access: number, type: number) {
	if (access < AccessLevel.admin) return setTableColumnsShown({ SAPIN: false, Email: false });

	if (type === BallotType.SA) return setTableColumnsShown({ SAPIN: false, Email: true });

	return setTableColumnsShown({ SAPIN: true, Email: true });
}

const maxWidth = 1600;

export function ResultsMain() {
	const dispatch = useAppDispatch();

	const access = useAppSelector(selectResultsAccess);
	const resultsBallot_id = useAppSelector(selectResultsBallot_id);
	const resultsBallot = useAppSelector((state) =>
		resultsBallot_id ? selectBallot(state, resultsBallot_id) : undefined
	);

	const defaultTablesConfig = useMemo(() => {
		if (resultsBallot) return getDefaultTablesConfig(access, resultsBallot.Type);
	}, [access, resultsBallot]);

	useEffect(() => {
		if (resultsBallot) dispatch(updateTableConfigAction(access, resultsBallot.Type));
	}, [dispatch, access, resultsBallot]);

	const { panels, widths, setWidths } = useResultsLayout();

	if (!resultsBallot) return null;

	return (
		<>
			{panels.includes("list") && (
				<ShowFilters
					style={{ maxWidth }}
					selectors={resultsSelectors}
					actions={resultsActions}
					fields={fields}
				/>
			)}

			<Panels widths={widths} setWidths={setWidths}>
				<Panel key="list" isVisible={panels.includes("list")}>
					<AppTable
						defaultTablesConfig={defaultTablesConfig}
						columns={tableColumns}
						estimatedRowHeight={32}
						selectors={resultsSelectors}
						actions={resultsActions}
					/>
				</Panel>
				<Panel key="detail" isVisible={panels.includes("detail")} className="details-panel">
					<ResultsDetail />
				</Panel>
			</Panels>
		</>
	);
}
