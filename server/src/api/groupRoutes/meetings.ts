/** Meetings API */
import { type Request, type Response, type NextFunction, Router } from "express";
import { AccessLevel } from "@802tools/schemas/access.js";
import { ForbiddenError } from "@/utils/index.js";
import { getMeetings, updateMeetings, addMeetings, deleteMeetings } from "@/services/meetings/meetings.js";
import {
	meetingCreatesSchema,
	meetingUpdatesSchema,
	meetingIdsSchema,
	meetingsQuerySchema
} from "@802tools/schemas/meetings.js";

function validatePermissions(req: Request, res: Response, next: NextFunction) {
	try {
		const { group } = req;
		if (!group) throw new Error("Group not set");

		const access = group.permissions.meetings || AccessLevel.none;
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

/** Get a list of meetings that meet an optionally specified set of constraints (e.g., groupId, toDate, fromDate, id). */
async function get(req: Request, res: Response, next: NextFunction) {
	try {
		const groupId = req.group!.id;
		let query = meetingsQuerySchema.parse(req.query);
		query = { ...query, groupId };
		const data = await getMeetings(req.user, query);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

/** Add meetings */
async function addMany(req: Request, res: Response, next: NextFunction) {
	try {
		const meetings = meetingCreatesSchema.parse(req.body);
		const data = await addMeetings(req.user, meetings);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

/** Update meetings */
async function updateMany(req: Request, res: Response, next: NextFunction) {
	try {
		const updates = meetingUpdatesSchema.parse(req.body);
		const data = await updateMeetings(req.user, updates);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

/** Remove meetings */
async function removeMany(req: Request, res: Response, next: NextFunction) {
	try {
		const ids = meetingIdsSchema.parse(req.body);
		const data = await deleteMeetings(req.user, ids);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

const router = Router();
router.all(/(.*)/, validatePermissions).route("/").get(get).post(addMany).patch(updateMany).delete(removeMany);

export default router;
