import { tool } from "@opencode-ai/plugin"
import { execFile } from "node:child_process"
import { promisify } from "node:util"
import { readFile, realpath } from "node:fs/promises"
import path from "node:path"

const exec = promisify(execFile)
const CLI_VERSION = "0.10.15"
const MAX_OUTPUT = 24000

function projectRoot(context) {
  return path.resolve(context.worktree || context.directory)
}

async function runCli(root, args, timeout = 180000) {
  const { stdout, stderr } = await exec(
    "npx",
    ["--yes", `hyperframes@${CLI_VERSION}`, ...args],
    { cwd: root, timeout, maxBuffer: 8 * 1024 * 1024, env: { ...process.env, HYPERFRAMES_AGENT: "1" } },
  )
  const output = [stdout, stderr && `STDERR:\n${stderr}`].filter(Boolean).join("\n")
  return output.length > MAX_OUTPUT ? output.slice(0, MAX_OUTPUT) + "\n[output truncated]" : output
}

function parseJsonOutput(output) {
  const start = output.indexOf("{")
  if (start < 0) return null
  try { return JSON.parse(output.slice(start)) } catch { return null }
}

export const hyperframes_catalog = tool({
  description: "Search and inspect the complete official HyperFrames registry, not only the repository's local motion catalog. Use before designing scenes or selecting blocks/components. Returns official registry items with descriptions, tags, dimensions, duration and preview URLs.",
  args: {
    query: tool.schema.string().optional().describe("Natural-language search across registry descriptions, e.g. 'kinetic typography captions'"),
    type: tool.schema.enum(["block", "component"]).optional().describe("Limit results to blocks or components"),
    tag: tool.schema.string().optional().describe("Filter by official registry tag"),
    semantic: tool.schema.boolean().optional().describe("Use on-device semantic search when supported; first run may download the CLI's small embedding model"),
  },
  async execute(args, context) {
    const root = projectRoot(context)
    const cliArgs = ["catalog", "--json"]
    if (args.query) cliArgs.push("--query", args.query)
    if (args.type) cliArgs.push("--type", args.type)
    if (args.tag) cliArgs.push("--tag", args.tag)
    if (args.semantic) cliArgs.push("--on-device")
    const output = await runCli(root, cliArgs)
    const parsed = parseJsonOutput(output)
    return parsed ? JSON.stringify(parsed, null, 2).slice(0, MAX_OUTPUT) : output
  },
})

export const hyperframes_install = tool({
  description: "Install an official HyperFrames registry block or component into this project. Use the registry search first, then install the exact item name. Returns the files created and the integration snippet.",
  args: {
    name: tool.schema.string().min(1).describe("Exact official registry item name or tag returned by hyperframes_catalog"),
  },
  async execute(args, context) {
    return await runCli(projectRoot(context), ["add", args.name, "--no-clipboard", "--json"])
  },
})

export const hyperframes_inspect = tool({
  description: "Read the source of an installed HyperFrames block, component, local catalog entry, or project file. Use this to understand the real HTML/CSS/JS integration contract before adapting it.",
  args: {
    file: tool.schema.string().min(1).describe("Project-relative file path returned by hyperframes_install or listed in the local catalog"),
    startLine: tool.schema.number().int().positive().optional().describe("Optional first line, 1-based"),
    endLine: tool.schema.number().int().positive().optional().describe("Optional last line, 1-based"),
  },
  async execute(args, context) {
    const root = projectRoot(context)
    const target = path.resolve(root, args.file)
    if (target !== root && !target.startsWith(root + path.sep)) throw new Error("Only project-relative files inside the worktree can be inspected.")
    const [rootReal, targetReal] = await Promise.all([realpath(root), realpath(target)])
    if (targetReal !== rootReal && !targetReal.startsWith(rootReal + path.sep)) throw new Error("Resolved path escapes the project worktree.")
    const raw = await readFile(targetReal, "utf8")
    const lines = raw.split("\n")
    const from = Math.max(1, args.startLine || 1)
    const to = Math.min(lines.length, args.endLine || Math.min(lines.length, from + 399))
    return `FILE: ${path.relative(root, targetReal)} (lines ${from}-${to} of ${lines.length})\n` + lines.slice(from - 1, to).map((line, i) => `${from + i}: ${line}`).join("\n")
  },
})

export const hyperframes_run = tool({
  description: "Run a supported HyperFrames CLI workflow in the current project: inspect CLI capabilities, validate, snapshot, render, preview or read framework docs. Prefer this over guessing CLI flags. Arguments are passed as separate argv values, never through a shell.",
  args: {
    command: tool.schema.enum(["help", "info", "check", "snapshot", "render", "preview", "docs", "templates", "skills"]).describe("HyperFrames CLI command"),
    args: tool.schema.array(tool.schema.string()).optional().describe("CLI arguments as separate values; do not include the leading 'hyperframes' command"),
    timeoutSeconds: tool.schema.number().int().min(5).max(900).optional().describe("Timeout, default 180 seconds; use longer for renders"),
  },
  async execute(args, context) {
    const allowed = new Set(["help", "info", "check", "snapshot", "render", "preview", "docs", "templates", "skills"])
    if (!allowed.has(args.command)) throw new Error("Unsupported HyperFrames command.")
    const timeout = (args.timeoutSeconds || 180) * 1000
    const cliArgs = [args.command, ...(args.args || [])]
    const output = await runCli(projectRoot(context), cliArgs, timeout)
    return output || "Command completed with no output."
  },
})
