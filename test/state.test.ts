// Item storage and the retry limit. Run: npm test
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { type Item, itemMeta } from "../src/item.ts";

const bytes = (s: string) => new TextEncoder().encode(s).length;

test("itemMeta fits in 2 KB, even with long text in a 3-byte script", () => {
	const long = "記事".repeat(400);
	const item: Item = { id: "abc-12345678", url: `https://example.com/${"x".repeat(900)}`, status: "failed", created: new Date().toISOString(), title: long, excerpt: long, byline: long, error: long, image: `https://img.example.com/${"y".repeat(370)}`, site: "example.com", lang: "ja-JP", run: "abcd1234", chunks: 12 };
	const json = itemMeta(item);
	assert.ok(bytes(json) + bytes("item") <= 2048, `${bytes(json)} bytes`);
	const meta = JSON.parse(json) as Item;
	assert.equal(meta.status, "failed");
	assert.equal(meta.url.length, 500);
	assert.ok(meta.title);
});

test("itemMeta keeps a normal item as it is", () => {
	const item: Item = { id: "abc-12345678", url: "https://example.com/post", status: "done", created: "2026-11-29T00:00:00.000Z", title: "A title", excerpt: "Some words." };
	assert.deepEqual(JSON.parse(itemMeta(item)), item);
});

test("MAX_ATTEMPTS is the queue's max_retries + 1", () => {
	const max = Number(/const MAX_ATTEMPTS = (\d+)/.exec(readFileSync("src/index.ts", "utf8"))?.[1]);
	const retries = Number(/"max_retries":\s*(\d+)/.exec(readFileSync("wrangler.jsonc", "utf8"))?.[1]);
	assert.equal(max, retries + 1);
});
