import { readFileSync, writeFileSync } from "node:fs";
import { checkJsonl, fixNewlines } from "./checker.ts";

interface Options {
  file: string;
  fixNewlines: boolean;
  help: boolean;
}

const usage = [
  "Usage: jmode <file.jsonl> [--fix-newlines]",
  "",
  "Checks each JSONL record and reports the first failing line and byte offset.",
  "",
  "Options:",
  "  --fix-newlines  Escape raw newline bytes inside JSON strings before validation",
  "  --help          Show this message",
].join(String.fromCharCode(10));

function parseArgs(argv: string[]): Options {
  let file = "";
  let fixNewlines = false;
  let help = false;
  for (const arg of argv) {
    if (arg === "--help" || arg === "-h") {
      help = true;
    } else if (arg === "--fix-newlines") {
      fixNewlines = true;
    } else if (arg.startsWith("-")) {
      throw new Error(`unknown flag: ${arg}`);
    } else if (file === "") {
      file = arg;
    } else {
      throw new Error(`unexpected argument: ${arg}`);
    }
  }
  return { file, fixNewlines, help };
}

function main(argv: string[]): number {
  let options: Options;
  try {
    options = parseArgs(argv);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 2;
  }
  if (options.help) {
    console.log(usage);
    return 0;
  }
  if (options.file === "") {
    console.error(usage);
    return 2;
  }
  let text: string;
  try {
    text = readFileSync(options.file, "utf8");
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error(`cannot read ${options.file}: ${detail}`);
    return 2;
  }
  if (options.fixNewlines) {
    const repaired = fixNewlines(text);
    if (repaired !== text) {
      writeFileSync(options.file, repaired, "utf8");
    }
    text = repaired;
  }
  const report = checkJsonl(text);
  if (report.ok) {
    console.log(`${report.lines} lines ok`);
    return 0;
  }
  const first = report.first;
  if (first === undefined) {
    console.log("0 lines ok");
    return 0;
  }
  console.error(`${options.file}:${first.line}:${first.byte ?? 0} ${first.message ?? "invalid JSON"}`);
  return 1;
}

process.exitCode = main(process.argv.slice(2));
