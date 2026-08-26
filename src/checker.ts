export interface LineResult {
  line: number;
  ok: boolean;
  byte?: number;
  message?: string;
}

export interface CheckReport {
  ok: boolean;
  lines: number;
  first?: LineResult;
  results: LineResult[];
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function positionFromMessage(message: string): number {
  const match = message.match(/position\s+(\d+)/i);
  if (match === null) {
    return 0;
  }
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

function byteOffset(text: string, index: number): number {
  const bounded = Math.max(0, Math.min(index, text.length));
  return Buffer.byteLength(text.slice(0, bounded), "utf8");
}

export function firstOffendingByte(text: string): number | null {
  try {
    JSON.parse(text);
    return null;
  } catch (error) {
    return byteOffset(text, positionFromMessage(errorMessage(error)));
  }
}

export function checkLine(text: string, line: number): LineResult {
  if (text.trim().length === 0) {
    return { line, ok: false, byte: 0, message: "empty line" };
  }
  try {
    JSON.parse(text);
    return { line, ok: true };
  } catch (error) {
    const message = errorMessage(error);
    return { line, ok: false, byte: byteOffset(text, positionFromMessage(message)), message };
  }
}

export function checkJsonl(text: string): CheckReport {
  const newline = String.fromCharCode(10);
  const normalized = text.endsWith(newline) ? text.slice(0, -1) : text;
  const rows = normalized.length === 0 ? [] : normalized.split(newline);
  const results = rows.map((row, index) => checkLine(row, index + 1));
  const first = results.find((result) => !result.ok);
  return { ok: first === undefined, lines: results.length, first, results };
}

export function fixNewlines(text: string): string {
  const newline = String.fromCharCode(10);
  const carriage = String.fromCharCode(13);
  const backslash = String.fromCharCode(92);
  let output = "";
  let inString = false;
  let escaped = false;
  for (const char of text) {
    if (char === newline && inString) {
      output += backslash + "n";
      escaped = false;
      continue;
    }
    if (char === carriage && inString) {
      output += backslash + "r";
      escaped = false;
      continue;
    }
    output += char;
    if (char === backslash && inString && !escaped) {
      escaped = true;
      continue;
    }
    if (char === '"' && !escaped) {
      inString = !inString;
    }
    escaped = false;
  }
  return output;
}
