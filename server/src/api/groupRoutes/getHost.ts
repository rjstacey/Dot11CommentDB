import type { Request } from "express";

export function getHost(req: Request) {
	/*const proxyHost = req.headers["x-forwarded-host"] as string;
	const m = /(http[s]?:\/\/[^/]+)\//.exec(req.headers["referer"] || "");
	const host = m ? m[1] : proxyHost || req.headers.host || "";
	return host;*/
	const protocol = req.protocol;
	const host = req.get("host"); // requires trusted proxy configuration
	const publicUrl = `${protocol}://${host}`;
	console.log(publicUrl);
	return publicUrl;
}
