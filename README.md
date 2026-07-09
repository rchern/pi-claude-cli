# pi-claude-cli

A [pi](https://github.com/mariozechner/pi-coding-agent) extension that routes LLM calls through the [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) as a subprocess. Use your Claude Pro/Max subscription as the LLM backend — no API key, no separate billing.

## How it works

The extension registers as a custom pi provider exposing all Claude models. Each request spawns a `claude -p` subprocess using the stream-json wire protocol, with `--resume` on follow-up turns to reuse the CLI's session state instead of replaying full history. Claude proposes tool calls, pi executes them natively. Custom pi tools are exposed to Claude via a schema-only MCP server.

## Requirements

- [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) installed and authenticated (`claude` on PATH)
- A Claude Pro or Max subscription
- [pi](https://github.com/mariozechner/pi-coding-agent) or [GSD](https://github.com/gsd-build/gsd-2)

## Installation

Add to `~/.gsd/agent/settings.json`:

```json
{
  "packages": ["npm:pi-claude-cli"]
}
```

Then select a Claude model via `/model` in the interactive UI. All Claude models appear under the `pi-claude-cli` provider.

## Features

- Streams text, thinking, and tool call tokens in real-time
- Maps tool names and arguments bidirectionally between Claude and pi
- Exposes custom pi tools to Claude via MCP (schema-only, no execution)
- Break-early pattern prevents Claude CLI from auto-executing tools
- Session resume via `--resume` eliminates history replay on follow-up turns
- Configurable thinking effort with elevated budgets for Opus models
- Cross-platform subprocess management (Windows, macOS, Linux)
- Inactivity timeout and process registry for cleanup

## Claude CLI context controls

By default, pi-claude-cli preserves Claude Code's normal context loading behavior. Advanced users can reduce duplicated context by setting environment variables before starting pi:

| Variable                               | Effect                                                                                                                         |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `PI_CLAUDE_CLI_SETTING_SOURCES`        | Passed to `claude --setting-sources`. Set to an empty string to skip user/project/local settings and CLAUDE.md auto-discovery. |
| `PI_CLAUDE_CLI_TOOLS`                  | Passed to `claude --tools`, for example `Read,Write,Edit,Bash,Grep,Glob`.                                                      |
| `PI_CLAUDE_CLI_DISABLE_SLASH_COMMANDS` | When truthy (`1`, `true`, `yes`, `on`), passes `--disable-slash-commands`.                                                     |
| `PI_CLAUDE_CLI_DISABLE_AUTO_MEMORY`    | When truthy, sets `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1` for the Claude subprocess.                                               |

Example:

```sh
PI_CLAUDE_CLI_SETTING_SOURCES= \
PI_CLAUDE_CLI_TOOLS=Read,Write,Edit,Bash,Grep,Glob \
PI_CLAUDE_CLI_DISABLE_SLASH_COMMANDS=1 \
PI_CLAUDE_CLI_DISABLE_AUTO_MEMORY=1 \
pi
```

## License

MIT
