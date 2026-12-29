/*
 * oauth2 API - handle oaut2 callbacks
 *
 * GET /calendar: oauth2 callback for calendar authorizations
 * GET /webex: oauth2 callback for webex authorizations
 */
import { Router } from "express";
import { completeAuthCalendarAccount } from "../services/meetings/calendar.js";
import { completeAuthWebexAccount } from "../services/meetings/webex.js";

const router = Router();
router
	.get("/calendar", (req, res, next) => {
		completeAuthCalendarAccount(req.query)
			.then(() => res.redirect("/meetings/accounts"))
			.catch(next);
	})
	.get("/webex", (req, res, next) => {
		completeAuthWebexAccount(req.query)
			.then(() => res.redirect("/meetings/accounts"))
			.catch(next);
	});

export default router;
