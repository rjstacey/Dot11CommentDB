/*
 * Handle MyProject roster spreadsheet files
 */
import ExcelJS from "exceljs";
import type { Response } from "express";
import { validateSpreadsheetHeader } from "@/utils/index.js";
import type { UserContext } from "../users.js";
import type { Member, MemberStatus } from "./members.js";
import type { UpdateRosterOptions } from "@802tools/schemas/members.js";

/*
 * MyProject Roster
 * Changed around 1/30/2025. Removed middle name and address.
 */
const myProjectRosterHeader = [
	"SA PIN",
	"Last Name",
	"First Name",
	//	"Middle Name",
	"Email Address",
	//	"Street Address/PO Box",
	//	"City",
	//	"State/Province",
	//	"Postal Code",
	//	"Country",
	//	"Phone",
	"Employer",
	"Affiliation",
	"Officer Role",
	"Involvement Level"
] as const;

const involvementLevelToStatus = {
	"Aspirant Member": "Aspirant",
	"Potential Member": "Potential Voter",
	"Voting Member": "Voter",
	"Non-Voting Member": "Non-Voter",
	Observer: "Observer",
	"Corresponding Member": "Other",
	Member: "Other",
	"Nearly Member": "Other"
} as const;

const mapInvolvementLevelToStatus = (involvementLevel: string): MemberStatus =>
	involvementLevelToStatus[involvementLevel] || "Other";

const activeInvolvementLevel = ["Aspirant Member", "Potential Member", "Voting Member"];

const statusToInvolvementLevel = {
	Observer: "Observer",
	Aspirant: "Aspirant Member",
	"Potential Voter": "Potential Member",
	Voter: "Voting Member",
	ExOfficio: "Voting Member",
	"Non-Voter": "Non-Voting Member"
} as const;

const mapStatusToInvolvementLevel = (status: string) => statusToInvolvementLevel[status] || "Observer";

const activeStatus = ["Aspirant", "Potential Voter", "Voter"];

type Col = {
	width: number;
	set?: (m: Member) => string | number;
};

const myProjectRosterColumns: Record<string, Col> = {
	"SA PIN": {
		width: 19,
		set: (m) => m.SAPIN
	},
	"Last Name": {
		width: 24,
		set: (m) => m.LastName
	},
	"First Name": {
		width: 20,
		set: (m) => m.FirstName
	},
	/*"Middle Name": {
        width: 18,
        set: (m) => m.MI,
    },*/
	"Email Address": {
		width: 41,
		set: (m) => m.Email
	},
	/*"Street Address/PO Box": { width: 41 },
    City: { width: 41 },
    "State/Province": { width: 41 },
    "Postal Code": { width: 41 },
    Country: { width: 41 },
    Phone: { width: 31 },*/
	Employer: {
		width: 25,
		set: (m) => m.Employer
	},
	Affiliation: {
		width: 30,
		set: (m) => m.Affiliation
	},
	"Officer Role": { width: 20 },
	"Involvement Level": {
		width: 26,
		set: (m) => mapStatusToInvolvementLevel(m.Status)
	}
};

function parseRosterEntry(u: string[]) {
	const LastName = u[1] || "";
	const FirstName = u[2] || "";
	const Name = FirstName + " " + LastName;
	return {
		SAPIN: parseInt(u[0], 10),
		Name,
		LastName,
		FirstName,
		MI: "",
		Email: u[3] || "",
		Employer: u[4] || "",
		Affiliation: u[5] || "",
		OfficerRole: u[6] || "",
		Status: mapInvolvementLevelToStatus(u[7])
	};
}

export async function parseMyProjectRosterSpreadsheet(buffer: Buffer) {
	const workbook = new ExcelJS.Workbook();
	await workbook.xlsx.load(buffer as unknown as ExcelJS.Buffer);

	const rows: string[][] = [];
	workbook.getWorksheet(1)?.eachRow((row) => {
		if (Array.isArray(row.values)) {
			const values = row.values.slice(1, myProjectRosterHeader.length + 1).map((v) => v?.toString() || "");
			rows.push(values);
		}
	});

	if (rows.length === 0) throw new Error("Got empty roster file");

	// Check the column names to make sure we have the right file
	validateSpreadsheetHeader(rows.shift()!, myProjectRosterHeader);

	// Parse each row and assign CommentID
	return rows.map(parseRosterEntry);
}

/*
 * generate MyProject roster spreadsheet
 */
export async function genMyProjectRosterSpreadsheet(user: UserContext, members: Member[], res: Response) {
	const workbook = new ExcelJS.Workbook();
	workbook.creator = user.Name;
	workbook.created = new Date();
	workbook.lastModifiedBy = user.Name;
	workbook.modified = new Date();

	const worksheet = workbook.addWorksheet("Roster Upload Template");
	worksheet.addRow(Object.keys(myProjectRosterColumns));
	worksheet.getRow(1).font = { bold: true };
	members.forEach((m, i) => {
		const row = worksheet.getRow(i + 2);
		row.values = Object.values(myProjectRosterColumns).map((col) =>
			typeof col.set === "function" ? col.set(m) : col.set || ""
		);
	});
	Object.values(myProjectRosterColumns).forEach((col, i) => {
		const column = worksheet.getColumn(i + 1);
		if (col.width) column.width = col.width;
	});

	res.attachment("RosterUsers.xlsx");
	return workbook.xlsx.write(res);
}

export async function updateMyProjectRoster(
	user: UserContext,
	members: Member[],
	options: UpdateRosterOptions,
	buffer: Buffer,
	res: Response
) {
	let workbook = new ExcelJS.Workbook();
	await workbook.xlsx.load(buffer as unknown as ExcelJS.Buffer);

	let ws = workbook.worksheets[0];
	if (!ws) throw new Error("Roster file has no worksheets");

	const headerRow = ws.getRow(1);
	if (!Array.isArray(headerRow.values)) throw new Error("Bad header row");
	const headerValues = headerRow.values.slice(1, myProjectRosterHeader.length + 1).map((v) => v?.toString() || "");
	validateSpreadsheetHeader(headerValues, myProjectRosterHeader);

	const sapinColNum = myProjectRosterHeader.indexOf("SA PIN") + 1;
	const emailColNum = myProjectRosterHeader.indexOf("Email Address") + 1;
	const involvementLevelColNum = myProjectRosterHeader.indexOf("Involvement Level") + 1;
	if (sapinColNum <= 0 || emailColNum <= 0 || involvementLevelColNum <= 0) throw new Error("indexing error");

	const unchangedRows: number[] = []; // row numbers, highest to lowest
	ws.eachRow((row) => {
		if (row.number === 1) return; // skip header
		const sapin = Number(row.getCell(sapinColNum).text);
		const email = row.getCell(emailColNum).text.toLowerCase();
		const involvementLevel = row.getCell(involvementLevelColNum).text;
		const currentlyActive = activeInvolvementLevel.includes(involvementLevel);

		let memberIndex = members.findIndex((m) => m.SAPIN === sapin);
		if (memberIndex < 0) memberIndex = members.findIndex((m) => m.Email.toLowerCase() === email);
		if (memberIndex >= 0) {
			// Member is in our database
			const m = members[memberIndex];
			members.splice(memberIndex, 1); // Handled this member so remove from list
			const newInvolvementLevel = statusToInvolvementLevel[m.Status];
			const newlyActive = activeInvolvementLevel.includes(newInvolvementLevel);
			// No change needed if the member is not currently active or has not become active
			if ((!currentlyActive && !newlyActive) || involvementLevel === newInvolvementLevel) {
				unchangedRows.unshift(row.number);
				return;
			}
			row.getCell(involvementLevelColNum).value = newInvolvementLevel;
		} else {
			// Member is not in our database
			if (!currentlyActive) {
				// No change needed if the member is not currently active
				unchangedRows.unshift(row.number);
				return;
			}
			// We have no record of this member; change to observer
			row.getCell(involvementLevelColNum).value = "Observer";
		}
	});

	if (options.removeUnchanged) {
		/*unchangedRows.forEach((n) => {
            ws.spliceRows(n, 1);
        }); too slow */
		const workbook2 = new ExcelJS.Workbook();
		const ws2 = workbook2.addWorksheet("Roster Changes", {
			properties: ws.properties
		});
		ws.eachRow((row) => {
			if (!unchangedRows.includes(row.number)) {
				const row2 = ws2.addRow(Array(row.cellCount).fill(""));
				row2.eachCell((cell2, i) => {
					const cell = row.getCell(i);
					cell2.value = cell.value;
					cell2.style = cell.style;
				});
			}
		});
		for (let i = 1; i <= ws.columns.length; i++) {
			ws2.getColumn(i).width = ws.getColumn(i).width;
		}
		workbook = workbook2;
		ws = ws2;
	}

	if (options.appendNew) {
		for (const m of members) {
			if (!activeStatus.includes(m.Status)) continue;
			const values = Object.values(myProjectRosterColumns).map((col) =>
				typeof col.set === "function" ? col.set(m) : col.set || ""
			);
			ws.addRow(values);
		}
	}

	workbook.lastModifiedBy = user.Name;
	workbook.modified = new Date();
	res.attachment("RosterUsers-updated.xlsx");
	return workbook.xlsx.write(res);
}
