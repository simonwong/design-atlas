#!/bin/sh
# PostToolUse hook: format and lint-fix the file Claude just edited with
# `ultracite fix` (oxlint --fix + oxfmt). Only JS/TS/JSON files inside the
# repo. Always exits 0 so a formatter problem never fails the edit; remaining
# lint errors surface in `pnpm check`.

command -v jq >/dev/null 2>&1 || exit 0

file=$(jq -r '.tool_input.file_path // empty' 2>/dev/null) || exit 0
[ -n "$file" ] || exit 0

root=${CLAUDE_PROJECT_DIR:-$(pwd)}
case "$file" in
/*) ;;
*) file="$root/$file" ;;
esac

[ -f "$file" ] || exit 0

# Resolve "..", "." and symlinks before the prefix check below, so a path
# like "$root/../x.ts" cannot pass it. realpath ships with macOS 13+ and
# Linux; the cd/pwd -P fallback resolves the directory part and skips a
# symlinked file.
resolve() {
	if command -v realpath >/dev/null 2>&1; then
		realpath "$1" 2>/dev/null
	elif [ -L "$1" ]; then
		return 1
	elif [ -d "$1" ]; then
		(cd "$1" 2>/dev/null && pwd -P)
	else
		dir=$(cd "$(dirname "$1")" 2>/dev/null && pwd -P) || return 1
		printf '%s/%s\n' "$dir" "$(basename "$1")"
	fi
}
root=$(resolve "$root") || exit 0
file=$(resolve "$file") || exit 0
[ -n "$root" ] && [ -n "$file" ] || exit 0

case "$file" in
"$root"/node_modules/* | "$root"/.git/*) exit 0 ;;
"$root"/*) ;;
*) exit 0 ;;
esac

case "$file" in
*.ts | *.tsx | *.mts | *.cts | *.js | *.jsx | *.mjs | *.cjs | *.json | *.jsonc) ;;
*) exit 0 ;;
esac

cd "$root" && pnpm exec ultracite fix "$file" >/dev/null 2>&1
exit 0
