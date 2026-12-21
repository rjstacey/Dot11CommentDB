import assert from "node:assert/strict";
import { test } from "node:test";
import type { Request } from "express";
import { create } from "content-disposition";
import { BadRequestError } from "./error.js";
import { fileBufferOrThrow } from "./upload.js";

test("upload headers preserve standard and Unicode filenames", () => {
	const buffer = Buffer.from("file");
	for (const filename of ["comments.xlsx", "日本.xlsx", 'a"b.xlsx']) {
		const request = {
			body: buffer,
			headers: { "content-disposition": create(filename) }
		} as Request;
		assert.deepEqual(fileBufferOrThrow(request), { filename, buffer });
	}
	const legacy = {
		body: buffer,
		headers: { "content-disposition": 'attachment; filename="comments.xlsx"' }
	} as Request;
	assert.deepEqual(fileBufferOrThrow(legacy), { filename: "comments.xlsx", buffer });
});

test("upload requests require a body and filename", () => {
	assert.throws(() => fileBufferOrThrow({ headers: {} } as Request), BadRequestError);
	assert.throws(() => fileBufferOrThrow({ body: Buffer.from("file"), headers: {} } as Request), BadRequestError);
});
