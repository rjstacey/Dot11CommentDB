/*
 * Handle MyProject ballot spreadsheet files
 */
import ExcelJS from "exceljs";
import type { Response } from "express";
import { validateSpreadsheetHeader, parseSpreadsheet } from "@/utils/index.js";
import { fromHtml } from "./commentsSpreadsheet.js";
import { getComments } from "./comments.js";
import type { Result } from "./results.js";
import type { CategoryType, Comment, CommentResolution } from "./comments.js";

const myProjectCommentsHeader = [
	"Comment ID",
	"Date",
	"Comment #",
	"Name",
	"Email",
	"Phone",
	"Style",
	"Index #",
	"Classification",
	"Vote",
	"Affiliation",
	"Category",
	"Page",
	"Subclause",
	"Line",
	"Comment",
	"File",
	"Must be Satisfied",
	"Proposed Change",
	"Disposition Status",
	"Disposition Detail",
	"Other1",
	"Other2",
	"Other3"
] as const;

const reCommentID = /(I|R\d+)-(\d+)/;

function parseMyProjectComment(c: string[]) {
	// MyProject uses <last name>, <first name> for comments but <first name> <last name> for results
	const [lastName, firstName] = c[3].split(", ");
	const name = (firstName ? firstName + " " : "") + lastName;

	const C_Clause = c[13] || "";
	const C_Line = c[14] || "";
	const C_Page = c[12] || "";
	let Page = parseFloat(C_Page) + parseFloat(C_Line) / 100;
	if (isNaN(Page)) Page = 0;

	const m = reCommentID.exec(c[2]);
	if (!m) throw new TypeError("Invalid Comment # = " + c[2]);
	const CommentID = Number(m[2]);

	const cat = c[11] ? c[11].charAt(0) : ""; // Category: first letter only (G, T or E)
	let Category: CategoryType;
	if (cat === "T" || cat == "E" || cat === "G") Category = cat;
	else Category = "T";

	const comment: Partial<Comment> = {
		C_Index: Number(c[0]), // Comment ID
		CommentID, // Comment #
		CommenterSAPIN: null,
		CommenterName: name, // Name
		CommenterEmail: c[4], // Email
		Category, // Category (G, T or E)
		C_Page: c[12] || "", // Page
		C_Clause, // Subclause
		C_Line, // Line
		Comment: c[15] || "", // Comment
		ProposedChange: c[18] || "", // Proposed Change
		MustSatisfy: c[17].toLowerCase() === "yes", // Must be Satisfied
		Clause: C_Clause,
		Page
	};

	return comment;
}

export async function parseMyProjectComments(startCommentId: number, filename: string, buffer: Buffer) {
	const rows = await parseSpreadsheet(filename, buffer, myProjectCommentsHeader, 0, 26);

	// Parse each row and assign CommentID
	return rows.map(parseMyProjectComment);
}

const mapResnStatus = {
	A: "ACCEPTED",
	V: "REVISED",
	J: "REJECTED"
};

/*
 * Add approved resolutions to an existing MyProject comment spreadsheet
 */
async function myProjectAddResolutions(buffer: Buffer, dbComments: CommentResolution[], res: Response) {
	const workbook = new ExcelJS.Workbook();
	try {
		await workbook.xlsx.load(buffer as unknown as ExcelJS.Buffer);
	} catch (err) {
		throw new TypeError("Invalid workbook: " + err);
	}

	const worksheet = workbook.getWorksheet(1);
	if (!worksheet) throw new TypeError("Unexpected file format; worksheet not found");

	// Check the column names to make sure we have the right file
	const row = worksheet.getRow(1);
	if (!row) throw new TypeError("Unexpected file format; header row not found");

	const headerV = Array.isArray(row.values) ? row.values.slice(1, 26) : [];
	const headerS = headerV.map((v) => v?.toString() || "");
	validateSpreadsheetHeader(headerS, myProjectCommentsHeader);

	worksheet.eachRow((row, i) => {
		if (i === 1) return; // skip header
		if (Array.isArray(row.values)) {
			const values = row.values.slice(1, 26).map((v) => v?.toString() || "");
			const comment = parseMyProjectComment(values);

			/* Find comment with matching identifier. */
			const dbC = dbComments.find((c) => c.C_Index === comment.C_Index);
			if (dbC && dbC.ApprovedByMotion) {
				//console.log(`found ${comment.C_Index}`)
				row.getCell(20).value = (dbC.ResnStatus && mapResnStatus[dbC.ResnStatus]) || "";
				row.getCell(21).value = fromHtml(dbC.Resolution || "");
			}
		}
	});

	return workbook.xlsx.write(res);
}

export async function exportResolutionsForMyProject(ballot_id: number, buffer: Buffer, res: Response) {
	const comments = (await getComments(ballot_id)).filter((c) => c.ResnStatus && c.ApprovedByMotion);

	res.attachment("comments_resolved.xlsx");
	return myProjectAddResolutions(buffer, comments, res);
}

/**
 * The myProject .xlsx file has "Affiliations(s)" while the .csv has "Affiliation(s)"
 */
const myProjectResultsHeader = [
	"Name",
	"EMAIL",
	/Affiliation[s]{0,1}(s)/,
	"Voter Classification",
	"Current Vote",
	"Comments"
] as const;

export async function parseMyProjectResults(filename: string, buffer: Buffer) {
	const rows = await parseSpreadsheet(filename, buffer, myProjectResultsHeader, 1);

	const results = rows.map((c) => {
		const result: Partial<Result> = {
			Name: c[0],
			Email: c[1],
			Affiliation: c[2],
			vote: c[4]
		};
		return result;
	});

	return results;
}
