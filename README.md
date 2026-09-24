# jmode-cli

Strict JSON mode checker for line-delimited model output. Each physical line is parsed on its own; the first failure reports the record number, UTF-8 byte offset, and parser message.

## Quick start

```sh
npm test
node --experimental-strip-types src/jmode.ts samples/out.jsonl
```

Repair raw newline bytes inside JSON strings before validation:

```sh
node --experimental-strip-types src/jmode.ts samples/out.jsonl --fix-newlines
```

## Options

| Flag | Argument | Default | Meaning |
| --- | --- | --- | --- |
| `--fix-newlines` | none | off | Escape newline bytes inside JSON strings, then validate |
| `--help` | none | off | Print usage and exit 0 |
| `<file>` | path | required | UTF-8 JSONL file to inspect |

The command reads the file as UTF-8, checks each non-empty physical record, and rewrites the file in place only when `--fix-newlines` is present.

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Every record parsed as strict JSON |
| `1` | A record failed validation |
| `2` | Missing argument or read error |

## Sample input

```json
{"id":1,"mode":"json"}
{"id":2,"mode":"json",}
```

## Sample output

```text
samples/out.jsonl:2:24 Expected double-quoted property name in JSON at position 23
```

Byte offsets are zero-based and measured after UTF-8 encoding. Empty lines are reported as failures so trailing separators do not hide gaps.

## Repair behavior

`--fix-newlines` walks the file with a small scanner. It tracks string boundaries and escapes raw newline bytes only while inside a JSON string. Record separators outside strings are preserved.

## Tests

```sh
npm test
```

The suite covers valid streams, malformed records, byte offsets, empty lines, and newline repair.

## Limits

The checker validates JSON syntax only. It does not enforce a schema, deduplicate keys, or repair structural errors. Use a schema validator when shape guarantees matter.
