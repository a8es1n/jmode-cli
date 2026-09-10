import test from "node:test";
import assert from "node:assert/strict";
import { checkJsonl, fixNewlines, firstOffendingByte } from "../src/checker.ts";

const newline = String.fromCharCode(10);
const backslash = String.fromCharCode(92);

test("accepts valid JSONL", () => {
  const report = checkJsonl('{"a":1}' + newline + '{"b":2}' + newline);
  assert.equal(report.ok, true);
  assert.equal(report.lines, 2);
});

test("reports the first failing line", () => {
  const report = checkJsonl('{"a":1}' + newline + '{"b":}' + newline);
  assert.equal(report.ok, false);
  assert.equal(report.first?.line, 2);
  assert.equal(typeof report.first?.byte, "number");
});

test("counts utf8 bytes before the failure", () => {
  const value = '{"é":1,}';
  const byte = firstOffendingByte(value);
  assert.notEqual(byte, null);
  assert.ok((byte ?? 0) > 0);
});

test("escapes raw newlines inside strings", () => {
  const input = '{"msg":"line one' + newline + 'line two"}' + newline;
  const expected = '{"msg":"line one' + backslash + 'nline two"}' + newline;
  const output = fixNewlines(input);
  assert.equal(output, expected);
  assert.equal(JSON.parse(output.trim()).msg, "line one" + newline + "line two");
});

test("preserves record separators", () => {
  const input = '{"a":1}' + newline + '{"b":2}' + newline;
  assert.equal(fixNewlines(input), input);
});

test("flags empty records", () => {
  const report = checkJsonl('{"a":1}' + newline + newline + '{"b":2}' + newline);
  assert.equal(report.ok, false);
  assert.equal(report.first?.line, 2);
});
