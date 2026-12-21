import type { Request } from "express";
import { parse } from "content-disposition";
import { BadRequestError } from "./error.js";

export function fileBufferOrThrow(req: Request): { filename: string; buffer: Buffer } {
	if (!req.body) throw new BadRequestError("Missing file");
	const disposition = req.headers["content-disposition"];
	const filename = disposition && parse(disposition).parameters.filename;
	if (!filename) throw new BadRequestError("Missing filename");
	return { filename, buffer: req.body };
}
