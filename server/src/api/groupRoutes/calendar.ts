/** Google calendar accounts API */
import { type Request, type Response, type NextFunction, Router } from "express";
import { BadRequestError, ForbiddenError } from "@/utils/index.js";
import { AccessLevel } from "@802tools/schemas/access.js";
import {
	getCalendarAccounts,
	addCalendarAccount,
	updateCalendarAccount,
	revokeAuthCalendarAccount,
	deleteCalendarAccount
} from "@/services/meetings/calendar.js";
import { calendarAccountChangeSchema, calendarAccountCreateSchema } from "@802tools/schemas/calendar.js";

function accountIdOrThrow(req: Request): number {
	const accountId = Number(req.params.accountId);
	if (isNaN(accountId)) throw new BadRequestError("Bad path parameter :accountId");
	return accountId;
}

function validatePermissions(req: Request, res: Response, next: NextFunction) {
	try {
		if (!req.group) throw new Error("Group not set");

		const access = req.group.permissions.meetings || AccessLevel.none;
		const grant =
			(req.method === "GET" && access >= AccessLevel.ro) ||
			(req.method === "PATCH" && access >= AccessLevel.rw) ||
			((req.method === "DELETE" || req.method === "POST") && access >= AccessLevel.admin);

		if (grant) {
			next();
			return;
		}

		throw new ForbiddenError();
	} catch (error) {
		next(error);
	}
}

/** Get a list of calendar accounts */
async function getAccounts(req: Request, res: Response, next: NextFunction) {
	try {
		const user = req.user;
		const groupId = req.group!.id;
		const data = await getCalendarAccounts(req, user, { groupId });
		res.json(data);
	} catch (error) {
		next(error);
	}
}

/** Add a calendar account */
async function addAccount(req: Request, res: Response, next: NextFunction) {
	try {
		const user = req.user;
		const groupId = req.group!.id;
		const account = calendarAccountCreateSchema.parse(req.body);
		const data = await addCalendarAccount(req, user, groupId, account);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

/** Update a calendar account */
async function updateAccount(req: Request, res: Response, next: NextFunction) {
	try {
		const user = req.user;
		const groupId = req.group!.id;
		const accountId = accountIdOrThrow(req);
		const changes = calendarAccountChangeSchema.parse(req.body);
		const data = await updateCalendarAccount(req, user, groupId, accountId, changes);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

/** Revoke a calendar account's authorization */
function revokeAccountAuth(req: Request, res: Response, next: NextFunction) {
	try {
		const user = req.user;
		const groupId = req.group!.id;
		const accountId = accountIdOrThrow(req);
		const data = revokeAuthCalendarAccount(req, user, groupId, accountId);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

/** Remove an account */
function removeAccount(req: Request, res: Response, next: NextFunction) {
	try {
		const groupId = req.group!.id;
		const accountId = accountIdOrThrow(req);
		const data = deleteCalendarAccount(groupId, accountId);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

const router = Router();
router.all(/(.*)/, validatePermissions).route("/accounts").get(getAccounts).post(addAccount);
router
	.patch("/accounts/:accountId", updateAccount)
	.patch("/accounts/:accountId/revoke", revokeAccountAuth)
	.delete("/accounts/:accountId", removeAccount);

export default router;
