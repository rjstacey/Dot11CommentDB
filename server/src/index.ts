/*
 * 802 tools server
 *
 * Robert Stacey
 */
import { setGlobalDispatcher, EnvHttpProxyAgent } from "undici";
import dotenv from "dotenv";
import path from "node:path";
import { createServer } from "node:http";
import express, { type ErrorRequestHandler, type RequestHandler } from "express";
import cors from "cors";

import login from "./auth/login.js";
import oauth2 from "./oauth2/index.js";
import api from "./api/index.js";

import { init as initDatabaseConnection } from "./utils/database.js";
import { init as jwtInit } from "./auth/jwt.js";

import { init as initEmail } from "./services/emailSend.js";

import { init as initMembers } from "./services/membership/members.js";
import { init as initMembersOverTime } from "./services/membership/membershipOverTime.js";
import { init as initAttendances } from "./services/membership/attendances.js";

import { init as initBallots } from "./services/commentResolution/ballots.js";
import { init as initComments } from "./services/commentResolution/comments.js";
import { init as initCommentHistory } from "./services/commentResolution/commentHistory.js";
import { init as initBallotVoters } from "./services/commentResolution/voters.js";
import { init as initBallotResults } from "./services/commentResolution/results.js";

import { init as initMeetings } from "./services/meetings/meetings.js";
import { init as initWebex } from "./services/meetings/webex.js";
import { init as initCalendar } from "./services/meetings/calendar.js";

import { init as initSocketIo } from "./socket.io/index.js";
import { init as initPoll } from "./services/polling/poll.js";

dotenv.config();

// EnvHttpProxyAgent automatically reads HTTP_PROXY, HTTPS_PROXY, and NO_PROXY environment variables
setGlobalDispatcher(new EnvHttpProxyAgent());

async function measuredInit(serviceName: string, initFn: () => Promise<void> | void) {
	process.stdout.write(`init ${serviceName}... `);
	const start = Date.now();
	await initFn();
	const elapsed = Date.now() - start;
	process.stdout.write(`success (${elapsed}ms)\n`);
}

async function initDatabase() {
	try {
		await measuredInit("database", initDatabaseConnection);
	} catch (error) {
		process.stdout.write("FAIL\n");
		console.warn(error);
		throw error;
	}
}

async function initServices() {
	try {
		await measuredInit("email", initEmail);

		await measuredInit("members", initMembers);
		await measuredInit("membership over time", initMembersOverTime);
		await measuredInit("attendances", initAttendances);

		await measuredInit("ballots", initBallots);
		await measuredInit("comments", initComments);
		await measuredInit("comment history", initCommentHistory);
		await measuredInit("ballot voters", initBallotVoters);
		await measuredInit("ballot results", initBallotResults);

		await measuredInit("meetings", initMeetings);
		await measuredInit("webex", initWebex);
		await measuredInit("calendar", initCalendar);
		await measuredInit("polls", initPoll);
	} catch (error) {
		process.stdout.write("FAIL\n");
		console.warn(error);
	}
}

const requestLog: RequestHandler = function (req, res, next) {
	console.log(req.method, req.url);
	next();
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const errorHandler: ErrorRequestHandler = function (err, req, res, next) {
	if (process.env.NODE_ENV === "development") console.warn(err);

	let message: string = "";
	let status = 500;
	if (typeof err === "string") {
		message = err;
	} else if (err instanceof Error) {
		message = err.message;
		if (err.name === "BadRequestError" || err.name === "ZodError") status = 400;
		else if (err.name === "AuthError") status = 401;
		else if (err.name === "ForbiddenError") status = 403;
		else if (err.name === "NotFoundError") status = 404;
		else {
			status = 500;
			message = "Internal error";
			console.error(err);
		}
	} else {
		try {
			message = err.toString();
		} catch {
			message = JSON.stringify(err);
		}
	}
	res.status(status).send(message);
};

function initExpressApp() {
	const app = express();
	app.set("trust proxy", "loopback");

	const configuredOrigins = (process.env.CORS_ALLOWED_ORIGINS ?? "")
		.split(",")
		.map((origin) => origin.trim())
		.filter(Boolean);
	const isDevelopment = process.env.NODE_ENV === "development";
	app.use(
		cors({
			origin(origin, callback) {
				if (!origin) {
					callback(null, true);
					return;
				}
				const allowed =
					configuredOrigins.includes(origin) ||
					(isDevelopment && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
				callback(null, allowed);
			}
		})
	);
	app.use(express.json({ limit: "10MB" }));
	app.use(express.urlencoded({ extended: true }));
	app.use(express.raw({ type: "application/octet-stream", limit: "100MB" }));

	// Log requests to console
	if (process.env.NODE_ENV === "development") app.use(requestLog);

	app.get("/health-check", async (req, res) => {
		res.status(200).send("I'm healthy!");
	});

	jwtInit();
	app.use("/auth", login); // User autherization (login and logout)
	app.use("/oauth2", oauth2); // OAuth2 completion callbacks
	app.use("/api", api); // Secure access to the REST API
	app.use(errorHandler); // Error handling

	let dir = process.cwd();
	if (process.env.NODE_ENV === "development") dir = path.join(dir, "../build");

	app.use(
		express.static(dir, {
			immutable: true,
			maxAge: "1d",
			setHeaders: (res, file) => {
				if (path.extname(file) === ".html") res.setHeader("Cache-Control", "no-cache");
			}
		})
	);

	/* If we can't find the static file, send the index page
	 * (e.g., a request for old asset) */
	app.get("/login", (req, res) => res.sendFile(path.join(dir, "auth/index.html")));
	app.get("/logout", (req, res) => res.sendFile(path.join(dir, "auth/logout.html")));
	app.get(/\/home\/.*/, (req, res) => res.sendFile(path.join(dir, "home/index.html")));
	app.get(/\/comments\/.*/, (req, res) => res.sendFile(path.join(dir, "comments/index.html")));
	app.get(/\/membership\/.*/, (req, res) => res.sendFile(path.join(dir, "membership/index.html")));
	app.get(/\/meetings\/.*/, (req, res) => res.sendFile(path.join(dir, "meetings/index.html")));
	app.get(/\/polling\/.*/, (req, res) => res.sendFile(path.join(dir, "polling/index.html")));

	// Redirect root to /root
	app.get("/", (req, res) => res.redirect("/home"));

	return app;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
	while (true) {
		try {
			await initDatabase();
			break;
		} catch {
			await sleep(5000);
		}
	}

	try {
		await initServices();
	} catch (error) {
		console.log(error);
		process.exitCode = 1;
	}

	console.log("init express app");
	const app = initExpressApp();
	console.log("create http server");
	const server = createServer(app);
	console.log("create socket.io server");
	initSocketIo(server);

	const LISTEN_PORT = process.env.PORT || 8080;
	server.listen(LISTEN_PORT, () => {
		console.log("👂 listening on port %s", LISTEN_PORT);
	});
}

main();
