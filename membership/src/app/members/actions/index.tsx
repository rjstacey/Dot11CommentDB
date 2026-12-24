import { Button } from "react-bootstrap";
import { TableColumnSelector, ShowDetailButton } from "@802tools/common";
import { useMembersLayout } from "@/hooks/membersLayout";

import { useAppSelector } from "@/store/hooks";
import { selectMembersState, Member, MembersDictionary } from "@/store/members";

import { MembersUpload } from "./MembersUpload";
import { MembersSummary } from "./MembersSummary";
import { MembersRoster } from "./MembersRoster";
import { MembersExport } from "./MembersExport";
import { membersSelectors, membersActions, tableColumns, quickSelect } from "../tableColumns";

import { refresh } from "../loader";

function copyHtmlToClipboard(html: string) {
	const type = "text/html";
	const blob = new Blob([html], { type });
	const data = [new ClipboardItem({ [type]: blob })];
	navigator.clipboard.write(data);
}

function setClipboard(selected: number[], members: MembersDictionary) {
	const td = (d: string | number) => `<td>${d}</td>`;
	const th = (d: string) => `<th>${d}</th>`;
	const header = `
		<tr>
			${th("SAPIN")}
			${th("Family Name")}
			${th("Given Name")}
			${th("MI")}
			${th("Email")}
			${th("Status")}
		</tr>`;
	const row = (m: Member) => `
		<tr>
			${td(m.SAPIN)}
			${td(m.LastName)}
			${td(m.FirstName)}
			${td(m.MI)}
			${td(m.Email)}
			${td(m.Status)}
		</tr>`;
	const table = `
		<style>
			table {border-collapse: collapse;}
			table, th, td {border: 1px solid black;}
			td {vertical-align: top;}
		</style>
		<table>
			${header}
			${selected.map((sapin) => row(members[sapin]!)).join("")}
		</table>`;

	copyHtmlToClipboard(table);
}

export function MembersActions() {
	const { selected, entities: members } = useAppSelector(selectMembersState);
	const { isNarrow, showDetail, toggleShowDetail } = useMembersLayout();

	return (
		<div className="d-flex flex-wrap align-items-center gap-2 w-100 p-2">
			<div className="d-flex align-items-center gap-2 overflow-auto">
				<MembersSummary />
			</div>
			<div className="d-flex align-items-center gap-2 ms-auto">
				<TableColumnSelector
					columns={tableColumns}
					selectors={membersSelectors}
					actions={membersActions}
					quickSelect={quickSelect}
				/>
				<ShowDetailButton isNarrow={isNarrow} showDetail={showDetail} toggleShowDetail={toggleShowDetail} />
			</div>
			<div className="d-flex align-items-center gap-2 ms-auto">
				<MembersRoster />
				<MembersExport />
				<MembersUpload />
				<Button
					className="bi-copy"
					variant="outline-secondary"
					title="Copy selected members to clipboard"
					aria-label="Copy selected members to clipboard"
					disabled={selected.length === 0}
					onClick={() => setClipboard(selected, members)}
				/>
				<Button
					className="bi-arrow-repeat"
					variant="outline-secondary"
					title="Refresh"
					aria-label="Refresh"
					onClick={refresh}
				/>
			</div>
		</div>
	);
}
