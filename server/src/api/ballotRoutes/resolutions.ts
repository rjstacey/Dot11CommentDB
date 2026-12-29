/** Resolutions API */
import { type Request, type Response, type NextFunction, Router } from "express";
import { ForbiddenError, fileBufferOrThrow } from "@/utils/index.js";
import { AccessLevel } from "@802tools/schemas/access.js";
import { commentResolutionQuerySchema } from "@802tools/schemas/comments.js";
import { resolutionsUploadParamsSchema } from "@802tools/schemas/uploadResolutions.js";
import {
	resolutionCreatesSchema,
	resolutionIdsSchema,
	resolutionUpdatesSchema
} from "@802tools/schemas/resolutions.js";
import { addResolutions, updateResolutions, deleteResolutions } from "@/services/commentResolution/resolutions.js";
import { uploadResolutions } from "@/services/commentResolution/uploadResolutions.js";

async function addMany(req: Request, res: Response, next: NextFunction) {
	try {
		const access = req.permissions?.comments || AccessLevel.none;
		// Need at least read-only privileges at the ballot level to add a resolution. Check for comment level privileges later.
		if (access < AccessLevel.ro) {
			throw new ForbiddenError("Need at least read-only privileges at the ballot level to add a resolution");
		}
		const ballot_id = req.ballot!.id;
		const query = commentResolutionQuerySchema.parse(req.query);
		const { modifiedSince } = query;
		const resolutions = resolutionCreatesSchema.parse(req.body);
		const data = await addResolutions(req.user, ballot_id, access, resolutions, modifiedSince);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

async function updateMany(req: Request, res: Response, next: NextFunction) {
	try {
		const access = req.permissions?.comments || AccessLevel.none;
		// Need at least read-only privileges at the ballot level to add a resolution. Check for comment level or resolution level
		// privileges later.
		if (access < AccessLevel.ro) {
			throw new ForbiddenError("Need at least read-only privileges at the ballot level to update a resolution");
		}
		const ballot_id = req.ballot!.id;
		const query = commentResolutionQuerySchema.parse(req.query);
		const { modifiedSince } = query;
		const updates = resolutionUpdatesSchema.parse(req.body);
		const data = await updateResolutions(req.user, ballot_id, access, updates, modifiedSince);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

async function removeMany(req: Request, res: Response, next: NextFunction) {
	try {
		const access = req.permissions?.comments || AccessLevel.none;
		// Need at least read-only privileges at the ballot level to delete a resolution. Check for comment level privileges later.
		if (access < AccessLevel.ro)
			throw new ForbiddenError("Need at least read-only privileges at the ballot level to delete a resolution");
		const ballot_id = req.ballot!.id;
		const query = commentResolutionQuerySchema.parse(req.query);
		const { modifiedSince } = query;
		const ids = resolutionIdsSchema.parse(req.body);
		const data = await deleteResolutions(req.user, ballot_id, access, ids, modifiedSince);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

async function uploadMany(req: Request, res: Response, next: NextFunction) {
	try {
		const access = req.permissions?.comments || AccessLevel.none;
		if (access < AccessLevel.rw) {
			throw new ForbiddenError("Need at least read-write privileges at the ballot level to upload resolutions");
		}
		const ballot_id = req.ballot!.id;

		const params = resolutionsUploadParamsSchema.parse(req.query);
		if (!Array.isArray(params.toUpdate)) params.toUpdate = [params.toUpdate];

		const { filename, buffer } = fileBufferOrThrow(req);

		const data = await uploadResolutions(
			req.user,
			ballot_id,
			params.toUpdate,
			params.matchAlgorithm,
			params.matchUpdate,
			params.sheetName,
			filename,
			buffer
		);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

const router = Router();
router.post("/upload", uploadMany).route("/").post(addMany).patch(updateMany).delete(removeMany);

export default router;
