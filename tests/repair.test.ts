import test from "node:test";
import assert from "node:assert/strict";
import { checkJsonl, fixNewlines } from "../src/checker.ts";

const newline = String.fromCharCode(10);
const carriage = String.fromCharCode(13);
const backslash = String.fromCharCode(92);

test("escapes carriage returns inside strings", () => {
  const input = '{"msg":"a' + carriage + 'b"}' + newline;
  const expected = '{"msg":"a' + backslash + 'rb"}' + newline;
  assert.equal(fixNewlines(input), expected);
});

test("keeps escaped quotes intact", () => {
  const input = '{"quote":"a ' + backslash + '" b"}';
  assert.equal(fixNewlines(input), input);
});

test("repairs records with embedded newlines", () => {
  const input = '{"a":"x' + newline + 'y"}' + newline + '{"b":2}' + newline;
  const output = fixNewlines(input);
  assert.equal(output, '{"a":"x' + backslash + 'ny"}' + newline + '{"b":2}' + newline);
  assert.equal(checkJsonl(output).ok, true);
});
