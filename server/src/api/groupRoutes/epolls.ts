/** ePolls API */
import { type Request, type Response, type NextFunction, Router } from "express";
import { AccessLevel } from "@802tools/schemas/access.js";
import { BadRequestError, ForbiddenError } from "@/utils/index.js";
import { getEpolls } from "@/services/commentResolution/epoll.js";

function validatePermissions(req: Request, res: Response, next: NextFunction) {
	try {
		if (!req.group) throw new Error("Group not set");

		const access = req.group.permissions.ballots || AccessLevel.none;
		const grant = access >= AccessLevel.admin;

		if (grant) {
			next();
			return;
		}
		throw new ForbiddenError();
	} catch (error) {
		next(error);
	}
}

/** Get a list of epolls */
async function getAll(req: Request, res: Response, next: NextFunction) {
	try {
		const groupName = req.group!.name;
		let n: number | undefined;
		if (typeof req.query.n === "string") {
			n = Number(req.query.n);
			if (isNaN(n)) throw new BadRequestError("Query parameter `n` must be a number");
		}
		const data = await getEpolls(req.user, groupName, n);
		res.json(data);
	} catch (error) {
		next(error);
	}
}

const router = Router();
router.all(/(.*)/, validatePermissions);
router.get("/", getAll);

export default router;
