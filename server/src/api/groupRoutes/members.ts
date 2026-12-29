/** Members API - Maintain the members roster. */
import { type Request, type Response, type NextFunction, Router } from "express";
import { BadRequestError, ForbiddenError, fileBufferOrThrow } from "@/utils/index.js";
import { AccessLevel } from "@802tools/schemas/access.js";
import {
	memberCreatesSchema,
	memberUpdatesSchema,
	memberIdsSchema,
	membersExportQuerySchema,
	membersUploadFormatSchema,
	statusChangeEntriesSchema,
	statusChangeEntryUpdatesSchema,
	statusChangeEntryIdsSchema,
	updateRosterOptionsSchema
} from "@802tools/schemas/members.js";
import {
	getMembers,
	getUserMembers,
	updateMembers,
	addMemberStatusChangeEntries,
	updateMemberStatusChangeEntries,
	deleteMemberStatusChangeEntries,
	addMembers,
	deleteMembers,
	uploadMembers,
	updateMyProjectRosterWithMemberStatus,
	membersExport
} from "@/services/membership/members.js";

function sapinPathParam(req: Request) {
	const id = Number(req.params.id);
	if (!Number.isSafeInteger(id) || id <= 0) throw new BadRequestError("Path parameter :id not a positive integer");
	return id;
}

function validatePermissions(req: Request, res: Response, next: NextFunction) {
	try {
		const { group } = req;
		if (!group) throw new Error("Group not set");

		const access = group.permissions.members || AccessLevel.none;
		const grant =
			// Getting a list of user members requires ro access */
			(req.method === "GET" && req.path === "/user" && access >= AccessLevel.ro) ||
			(req.method === "GET" && access >= AccessLevel.rw) ||
			// Need read-write privileges to update members
			(req.method === "PATCH" && access >= AccessLevel.rw) ||
			// Need admin privileges to add or delete members
			((req.method === "DELETE" || req.method === "POST") && access >= AccessLevel.admin);

		if (grant) return next();
		throw new ForbiddenError();
	} catch (error) {
		next(error);
	}
}

async function get(req: Request, res: Response, next: NextFunction) {
	try {
		const group = req.group!;
		const groupId = group.id;
		const data = await getMembers({ groupId });
		res.json(data);
	} catch (error) {
		next(error);
	}
}

async function addMany(req: Request, res: Response, next: NextFunction) {
	try {
		const { body } = req;
		const groupId = req.group!.id;
		const members = memberCreatesSchema.parse(body);
		const data = await addMembers(groupId, members);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

async function updateMany(req: Request, res: Response, next: NextFunction) {
	try {
		const group = req.group!;
		const { body } = req;
		const updates = memberUpdatesSchema.parse(body);
		const data = await updateMembers(group.id, updates);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

async function removeMany(req: Request, res: Response, next: NextFunction) {
	try {
		const { body } = req;
		const group = req.group!;
		const ids = memberIdsSchema.parse(body);
		const data = await deleteMembers(group.id, ids);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

async function statusChangeHistory_addMany(req: Request, res: Response, next: NextFunction) {
	try {
		const { body } = req;
		const group = req.group!;
		const id = sapinPathParam(req);
		const entries = statusChangeEntriesSchema.parse(body);
		const data = await addMemberStatusChangeEntries(group.id, id, entries);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

async function statusChangeHistory_updateMany(req: Request, res: Response, next: NextFunction) {
	try {
		const { body } = req;
		const group = req.group!;
		const id = sapinPathParam(req);
		const updates = statusChangeEntryUpdatesSchema.parse(body);
		const data = await updateMemberStatusChangeEntries(group.id, id, updates);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

async function statusChangeHistory_removeMany(req: Request, res: Response, next: NextFunction) {
	try {
		const { body } = req;
		const group = req.group!;
		const id = sapinPathParam(req);
		const ids = statusChangeEntryIdsSchema.parse(body);
		const data = await deleteMemberStatusChangeEntries(group.id, id, ids);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

async function getUser(req: Request, res: Response, next: NextFunction) {
	try {
		const group = req.group!;
		const access = group.permissions.members || AccessLevel.none;
		const data = await getUserMembers(access, group.id);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

async function postUpload(req: Request, res: Response, next: NextFunction) {
	try {
		const group = req.group!;
		const format = membersUploadFormatSchema.parse(req.query.format);
		const { filename, buffer } = fileBufferOrThrow(req);
		const data = await uploadMembers(group.id, format, filename, buffer);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

async function patchRoster(req: Request, res: Response, next: NextFunction) {
	try {
		const group = req.group!;
		const options = updateRosterOptionsSchema.parse(req.query);
		const { filename, buffer } = fileBufferOrThrow(req);
		await updateMyProjectRosterWithMemberStatus(req.user, group.id, options, filename, buffer, res);
		res.end();
	} catch (error) {
		next(error);
	}
}

async function getExport(req: Request, res: Response, next: NextFunction) {
	try {
		const group = req.group!;
		const access = group.permissions.members || AccessLevel.none;
		if (access < AccessLevel.admin) throw new ForbiddenError();
		const query = membersExportQuerySchema.parse(req.query);
		await membersExport(group, query, res);
		res.end();
	} catch (error) {
		next(error);
	}
}

const router = Router();

router
	.all(/(.*)/, validatePermissions)
	.get("/user", getUser)
	.post("/upload", postUpload)
	.patch("/roster", patchRoster)
	.get("/export", getExport);

router.route("/").get(get).post(addMany).patch(updateMany).delete(removeMany);

router
	.route("/:id/StatusChangeHistory")
	.post(statusChangeHistory_addMany)
	.patch(statusChangeHistory_updateMany)
	.delete(statusChangeHistory_removeMany);

export default router;
