import assert from "node:assert/strict";
import { test } from "node:test";
import { parse } from "content-disposition";
import fetcher, { ResponseError } from "./appFetch";

test("failed downloads reject with a ResponseError for a null JSON body", async (context) => {
	context.mock.method(
		globalThis,
		"fetch",
		async () => new Response("null", { status: 400, headers: { "content-type": "application/json" } })
	);
	await assert.rejects(fetcher.getFile("/file"), (error) => {
		assert.ok(error instanceof ResponseError);
		assert.equal(error.message, "null");
		return true;
	});
});

test("downloads use quoted, unquoted, escaped, and extended filenames", async (context) => {
	let disposition = "";
	context.mock.method(
		globalThis,
		"fetch",
		async () => new Response("file", { headers: { "content-disposition": disposition } })
	);
	for (const [header, expected] of [
		["attachment; filename=comments.xlsx", "comments.xlsx"],
		['attachment; filename="comments.xlsx"', "comments.xlsx"],
		['attachment; filename="a\\"b.xlsx"', 'a"b.xlsx'],
		["attachment; filename=report.xlsx; filename*=UTF-8''%E6%97%A5%E6%9C%AC.xlsx", "日本.xlsx"]
	]) {
		disposition = header;
		assert.equal(await fetcher.getFile("/file"), expected);
		assert.equal(await fetcher.patchFile("/file"), expected);
	}
});

test("uploads encode Unicode filenames in valid request headers", async (context) => {
	const file = new File(["file"], "日本.xlsx");
	let disposition = "";
	context.mock.method(globalThis, "fetch", async (_url, options) => {
		disposition = new Headers(options?.headers).get("content-disposition") || "";
		return new Response("{}", { headers: { "content-type": "application/json" } });
	});
	await fetcher.postFile("/file", file);
	assert.equal(parse(disposition).parameters.filename, file.name);
	await fetcher.patchFile("/file", file);
	assert.equal(parse(disposition).parameters.filename, file.name);
});
