import { productEnv, productDataDir, isDawidRuntime } from "./productRuntime.js";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DEFAULT_ANALYSIS_LIMITS, type AnalysisLimits } from "./analysis/types.js";
export type BashMode = "off" | "safe" | "full";
export type BashTranscriptMode = "compact" | "full";
export type BashRuntimePreference = "auto" | "native-bash" | "wsl";
export type CodexSessionsMode = "off" | "metadata" | "read";
export type WriteMode = "off" | "handoff" | "workspace";
export type ToolMode = "minimal" | "standard" | "full";
export const MIN_HTTP_TOKEN_BYTES = 24;

export interface CodexProConfig {
  defaultRoot: string;
  allowedRoots: string[];
  host: string;
  port: number;
  widgetDomain: string;
  authToken?: string;
  requireHttpToken: boolean;
  bashMode: BashMode;
  bashRuntime: BashRuntimePreference;
  bashExecutable?: string;
  gitExecutable?: string;
  executionBackend: "host" | "docker";
  dockerExecutable: string;
  dockerImage?: string;
  dockerMemoryMb: number;
  dockerCpus: number;
  dockerPidsLimit: number;
  bashTranscript: BashTranscriptMode;
  bashSessionId?: string;
  requireBashSession: boolean;
  codexSessions: CodexSessionsMode;
  codexDir: string;
  writeMode: WriteMode;
  toolMode: ToolMode;
  exposeAbsolutePaths: boolean;
  inheritEnv: boolean;
  maxReadBytes: number;
  maxWriteBytes: number;
  maxOutputBytes: number;
  maxBashObservedOutputBytes: number;
  maxBashTimeoutMs: number;
  maxWorkspaceProcesses: number;
  maxProcessOutputBytes: number;
  maxProcessReadBytes: number;
  maxCheckOutputBytes: number;
  maxImportBytes: number;
  maxSearchResults: number;
  maxHttpSessions: number;
  httpSessionTtlMs: number;
  maxOperationBytes: number;
  maxOperationFiles: number;
  maxOperationDurationMs: number;
  maxOperationReceipts: number;
  operationDir: string;
  checkpointDir: string;
  activityDir: string;
  maxActivityRecords: number;
  maxActivityBytes: number;
  projectTrustDir: string;
  hookTimeoutMs: number;
  hookMaxOutputBytes: number;
  blockedGlobs: string[];
  contextDir: string;
  toolCards: boolean;
  connectionTest: boolean;
  allowGitPush: boolean;
  codeGraphEnabled: boolean;
  codeGraphExecutable?: string;
  codeGraphArgs: string[];
  codeGraphMaxStaleMs: number;
  lspEnabled: boolean;
  lspExecutable?: string;
  lspArgs: string[];
  lspTimeoutMs: number;
  maxArchiveCompressedBytes: number;
  maxArchiveEntries: number;
  maxArchiveExpandedBytes: number;
  maxArchiveCompressionRatio: number;
  maxDocumentBytes: number;
  maxDocumentOutputBytes: number;
  artifactExportEnabled: boolean;
  localServiceProbeEnabled: boolean;
  maxExportBytes: number;
  goalsEnabled: boolean;
  goalDir: string;
  jobDir: string;
  batchDir: string;
  maxGoals: number;
  maxGoalTasks: number;
  maxGoalWorkers: number;
  analysisEnabled: boolean;
  analysisLimits: AnalysisLimits;
}

const DEFAULT_BLOCKED_GLOBS = [
  ".git",
  ".git/**",
  "**/.git/**",
  "node_modules",
  "node_modules/**",
  "**/node_modules/**",
  ".env",
  ".env/**",
  ".env.*",
  ".env.*/**",
  "**/.env",
  "**/.env/**",
  "**/.env.*",
  "**/.env.*/**",
  "**/*.pem",
  "**/*.key",
  "**/id_rsa",
  "**/id_rsa.*",
  "**/id_ed25519",
  "**/id_ed25519.*",
  "**/.ssh/**",
  "dist",
  "dist/**",
  "**/dist/**",
  "build",
  "build/**",
  "**/build/**",
  ".next",
  ".next/**",
  "**/.next/**",
  "coverage",
  "coverage/**",
  "**/coverage/**",
  ".cache",
  ".cache/**",
  "**/.cache/**"
];

function parseArgs(argv: string[]): Record<string, string | string[] | boolean> {
  const out: Record<string, string | string[] | boolean> = {};
  for (let i = 0; i < argv.length; i += 1) {
    const raw = argv[i];
    if (!raw.startsWith("--")) continue;
    const withoutPrefix = raw.slice(2);
    const eqIndex = withoutPrefix.indexOf("=");
    let key: string;
    let value: string | boolean;
    if (eqIndex >= 0) {
      key = withoutPrefix.slice(0, eqIndex);
      value = withoutPrefix.slice(eqIndex + 1);
    } else {
      key = withoutPrefix;
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        value = next;
        i += 1;
      } else {
        value = true;
      }
    }

    if (key.startsWith("sync-call-deadline")) throw new Error("Synchronous tool-call deadlines were removed in 0.34.0; remove the obsolete argument.");
    if (key === "allow-root") {
      const prev = out[key];
      if (Array.isArray(prev)) prev.push(String(value));
      else if (prev) out[key] = [String(prev), String(value)];
      else out[key] = [String(value)];
    } else {
      out[key] = value;
    }
  }
  return out;
}

export function expandHome(input: string): string {
  if (!input || input === "~") return os.homedir();
  if (input.startsWith("~/")) return path.join(os.homedir(), input.slice(2));
  return input;
}

function splitList(value: string | undefined, delimiter: string = path.delimiter): string[] {
  if (!value) return [];
  return value
    .split(delimiter)
    .map((part) => part.trim())
    .filter(Boolean);
}

function splitRoots(value: string | undefined): string[] {
  return splitList(value, path.delimiter);
}

function toRealDir(input: string): string {
  const expanded = expandHome(input);
  const resolved = path.resolve(expanded);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Directory does not exist: ${resolved}`);
  }
  const stat = fs.statSync(resolved);
  if (!stat.isDirectory()) {
    throw new Error(`Not a directory: ${resolved}`);
  }
  return fs.realpathSync.native(resolved);
}

function numberFrom(value: string | undefined, fallback: number, min: number, max: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(parsed)));
}

function bashModeFrom(value: string | undefined): BashMode {
  if (value === "off" || value === "safe" || value === "full") return value;
  return "safe";
}

function bashRuntimeFrom(value: string | undefined): BashRuntimePreference {
  if (value === "auto" || value === "native-bash" || value === "wsl") return value;
  return "auto";
}

function bashExecutableFrom(value: string | undefined): string | undefined {
  const raw = value?.trim();
  if (!raw) return undefined;
  const expanded = expandHome(raw);
  if (!path.isAbsolute(expanded) && !path.win32.isAbsolute(expanded)) {
    throw new Error("CODEXPRO_BASH_EXECUTABLE must be an absolute path to a Bash executable.");
  }
  const resolved = path.resolve(expanded);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    throw new Error(`CODEXPRO_BASH_EXECUTABLE does not point to a file: ${resolved}`);
  }
  return fs.realpathSync.native(resolved);
}

function gitExecutableFrom(value: string | undefined): string | undefined {
  const raw = value?.trim();
  if (!raw) return undefined;
  const expanded = expandHome(raw);
  if (!path.isAbsolute(expanded) && !path.win32.isAbsolute(expanded)) {
    throw new Error("CODEXPRO_GIT_EXECUTABLE must be an absolute path to a Git executable.");
  }
  const resolved = path.resolve(expanded);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) throw new Error(`CODEXPRO_GIT_EXECUTABLE does not point to a file: ${resolved}`);
  return fs.realpathSync.native(resolved);
}

function executionBackendFrom(value: string | undefined): "host" | "docker" {
  if (value === "docker") return "docker";
  return "host";
}

function dockerExecutableFrom(value: string | undefined): string {
  const raw = value?.trim() || "docker";
  if (raw.length > 1000 || /[\0\r\n]/.test(raw)) throw new Error("CODEXPRO_DOCKER_EXECUTABLE must be one line.");
  if (!/[\\/]/.test(raw)) {
    if (!/^[A-Za-z0-9._-]+$/.test(raw)) throw new Error("CODEXPRO_DOCKER_EXECUTABLE must be a command name or absolute file path.");
    return raw;
  }
  const expanded = expandHome(raw);
  if (!path.isAbsolute(expanded) && !path.win32.isAbsolute(expanded)) throw new Error("CODEXPRO_DOCKER_EXECUTABLE path must be absolute.");
  const resolved = path.resolve(expanded);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) throw new Error(`CODEXPRO_DOCKER_EXECUTABLE does not point to a file: ${resolved}`);
  return fs.realpathSync.native(resolved);
}

function dockerImageFrom(value: string | undefined): string | undefined {
  const raw = value?.trim();
  if (!raw) return undefined;
  if (!/^[A-Za-z0-9][A-Za-z0-9._/:@-]{0,499}$/.test(raw)) {
    throw new Error("CODEXPRO_DOCKER_IMAGE must be a single local image reference and cannot begin with an option prefix.");
  }
  return raw;
}

function decimalFrom(value: string | undefined, fallback: number, min: number, max: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(min, Math.min(max, parsed));
}
function bashTranscriptFrom(value: string | undefined): BashTranscriptMode {
  if (value === "compact" || value === "full") return value;
  return "compact";
}

function codexSessionsFrom(value: string | undefined): CodexSessionsMode {
  if (value === "metadata" || value === "read") return value;
  if (value === "1" || value === "true" || value === "yes" || value === "on") return "metadata";
  return "off";
}

function bashSessionIdFrom(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(trimmed)) {
    throw new Error("CODEXPRO_BASH_SESSION_ID must be 1-64 characters using letters, numbers, dot, underscore, or dash, and must start with a letter or number.");
  }
  return trimmed;
}

function writeModeFrom(value: string | undefined): WriteMode {
  if (value === "off" || value === "handoff" || value === "workspace") return value;
  return "workspace";
}

function toolModeFrom(value: string | undefined): ToolMode {
  if (value === "minimal" || value === "standard" || value === "full") return value;
  return "standard";
}

function widgetDomainFrom(value: string | undefined): string {
  const raw = value?.trim() || "https://rebel0789.github.io";
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`CODEXPRO_WIDGET_DOMAIN must be a valid origin URL, got: ${raw}`);
  }
  if (parsed.protocol !== "https:") {
    throw new Error("CODEXPRO_WIDGET_DOMAIN must use https.");
  }
  if (parsed.pathname !== "/" || parsed.search || parsed.hash) {
    throw new Error("CODEXPRO_WIDGET_DOMAIN must be an origin only, for example https://widgets.example.com.");
  }
  return parsed.origin;
}

function contextDirFrom(value: string | undefined): string {
  const raw = (value?.trim() || ".ai-bridge").replaceAll("\\", "/");
  if (path.isAbsolute(raw) || path.win32.isAbsolute(raw)) {
    throw new Error("CODEXPRO_CONTEXT_DIR must be a workspace-relative hidden directory, for example .ai-bridge.");
  }

  const normalized = path.posix.normalize(raw);
  if (!normalized || normalized === "." || normalized === ".." || normalized.startsWith("../")) {
    throw new Error("CODEXPRO_CONTEXT_DIR must stay inside the workspace.");
  }

  const parts = normalized.split("/");
  if (parts.some((part) => !part || part === "." || part === "..")) {
    throw new Error("CODEXPRO_CONTEXT_DIR must be a simple relative directory path.");
  }
  if (!parts[0].startsWith(".")) {
    throw new Error("CODEXPRO_CONTEXT_DIR must start with a hidden directory such as .ai-bridge.");
  }

  const blocked = new Set([".git", ".ssh", ".gnupg", ".cache", "node_modules", "src", "dist", "build", ".next", "coverage"]);
  if (parts.some((part) => blocked.has(part))) {
    throw new Error("CODEXPRO_CONTEXT_DIR cannot point at source, dependency, build, cache, or credential directories.");
  }
  return normalized;
}

function boolFrom(value: string | undefined, fallback = false): boolean {
  if (value === undefined) return fallback;
  return ["1", "true", "yes", "y", "on"].includes(value.toLowerCase());
}

function isLoopbackHost(host: string): boolean {
  return host === "127.0.0.1" || host === "localhost" || host === "::1";
}

function jsonStringArrayFrom(value: string | undefined, label: string): string[] {
  if (!value?.trim()) return [];
  let parsed: unknown;
  try { parsed = JSON.parse(value); } catch { throw new Error(`${label} must be a JSON array of strings.`); }
  if (!Array.isArray(parsed) || parsed.length > 32 || parsed.some((item) => typeof item !== "string" || item.length > 1000 || /[\0\r\n]/.test(item))) {
    throw new Error(`${label} must be a JSON array of up to 32 one-line strings.`);
  }
  return parsed as string[];
}

function optionalCommand(value: string | undefined, label: string): string | undefined {
  const raw = value?.trim();
  if (!raw) return undefined;
  if (raw.length > 1000 || /[\0\r\n]/.test(raw)) throw new Error(`${label} must be one line.`);
  return expandHome(raw);
}

export function loadConfig(argv = process.argv.slice(2)): CodexProConfig {
  const args = parseArgs(argv);
  if (productEnv("SYNC_CALL_DEADLINE_MODE") !== undefined || productEnv("SYNC_CALL_DEADLINE_MS") !== undefined) {
    throw new Error("CODEXPRO_SYNC_CALL_DEADLINE_* was removed in 0.34.0; unset those variables. Per-operation safety timeouts remain available.");
  }

  const rootFromArgs = typeof args.root === "string" ? args.root : undefined;
  const root = rootFromArgs ?? productEnv("ROOT") ?? process.env.CODEBASE_BRIDGE_REPO_ROOT ?? process.cwd();
  const defaultRoot = toRealDir(root);

  const allowRootArgs = Array.isArray(args["allow-root"])
    ? args["allow-root"]
    : typeof args["allow-root"] === "string"
      ? [args["allow-root"]]
      : [];
  const envAllowedRoots = [
    ...splitRoots(productEnv("ALLOWED_ROOTS")),
    ...splitRoots(process.env.CODEBASE_BRIDGE_ALLOWED_ROOTS)
  ];

  const allowHome = productEnv("ALLOW_HOME") === "1" || args["allow-home"] === true;
  const requestedAllowed = [defaultRoot, ...allowRootArgs, ...envAllowedRoots, ...(allowHome ? [os.homedir()] : [])];
  const allowedRoots = [...new Set(requestedAllowed.map(toRealDir))];

  const portArg = typeof args.port === "string" ? args.port : undefined;
  const hostArg = typeof args.host === "string" ? args.host : undefined;
  const bashArg = typeof args.bash === "string" ? args.bash : undefined;
  const bashRuntimeArg = typeof args["bash-runtime"] === "string" ? args["bash-runtime"] : undefined;
  const bashExecutableArg = typeof args["bash-executable"] === "string" ? args["bash-executable"] : undefined;
  const gitExecutableArg = typeof args["git-executable"] === "string" ? args["git-executable"] : undefined;
  const bashTranscriptArg = typeof args["bash-transcript"] === "string" ? args["bash-transcript"] : undefined;
  const bashSessionArg = typeof args["bash-session"] === "string" ? args["bash-session"] : undefined;
  const codexSessionsArg = typeof args["codex-sessions"] === "string" ? args["codex-sessions"] : undefined;
  const codexDirArg = typeof args["codex-dir"] === "string" ? args["codex-dir"] : undefined;
  const requireBashSessionArg =
    args["require-bash-session"] === true
      ? "true"
      : typeof args["require-bash-session"] === "string"
        ? args["require-bash-session"]
        : undefined;
  const writeArg = typeof args.write === "string" ? args.write : undefined;
  const toolModeArg = typeof args["tool-mode"] === "string" ? args["tool-mode"] : undefined;
  const widgetDomainArg = typeof args["widget-domain"] === "string" ? args["widget-domain"] : undefined;
  const toolCardsArg =
    args["tool-cards"] === true
      ? "true"
      : typeof args["tool-cards"] === "string"
        ? args["tool-cards"]
        : undefined;
  const localServiceProbeArg = args["local-service-probe"] === true ? "true" : typeof args["local-service-probe"] === "string" ? args["local-service-probe"] : undefined;
  const extraBlockedGlobs = splitList(productEnv("BLOCKED_GLOBS"), ",");
  const host = hostArg ?? productEnv("HOST") ?? process.env.HOST ?? "127.0.0.1";
  const authToken = productEnv("HTTP_TOKEN") ?? process.env.CODEBASE_BRIDGE_HTTP_TOKEN;
  if (authToken && Buffer.byteLength(authToken, "utf8") < MIN_HTTP_TOKEN_BYTES) {
    throw new Error(
      `CODEXPRO_HTTP_TOKEN must be at least ${MIN_HTTP_TOKEN_BYTES} bytes. ` +
      "Use `codexpro start` to generate a strong token."
    );
  }
  const allowNoToken = boolFrom(productEnv("ALLOW_NO_HTTP_TOKEN"), false) && isLoopbackHost(host);
  const requireHttpToken =
    (!authToken && !allowNoToken) ||
    boolFrom(productEnv("REQUIRE_HTTP_TOKEN"), false) ||
    boolFrom(productEnv("TUNNEL_MODE"), false) ||
    (!isLoopbackHost(host) && !allowNoToken);
  const bashSessionId = bashSessionIdFrom(bashSessionArg ?? productEnv("BASH_SESSION_ID"));
  const requireBashSession = boolFrom(requireBashSessionArg ?? productEnv("REQUIRE_BASH_SESSION"), false);
  if (requireBashSession && !bashSessionId) {
    throw new Error("CODEXPRO_REQUIRE_BASH_SESSION requires CODEXPRO_BASH_SESSION_ID or --bash-session.");
  }
  const executionBackend = executionBackendFrom(productEnv("EXECUTION_BACKEND"));
  const dockerImage = dockerImageFrom(productEnv("DOCKER_IMAGE"));
  if (executionBackend === "docker" && !dockerImage) {
    throw new Error("CODEXPRO_EXECUTION_BACKEND=docker requires CODEXPRO_DOCKER_IMAGE for an already-local image.");
  }
  const maxReadBytes = numberFrom(productEnv("MAX_READ_BYTES"), 180_000, 4_000, 2_000_000);
  const maxOutputBytes = numberFrom(productEnv("MAX_OUTPUT_BYTES"), 120_000, 4_000, 2_000_000);
  const maxBashObservedOutputBytes = Math.max(
    maxOutputBytes + 1,
    numberFrom(productEnv("MAX_BASH_OBSERVED_OUTPUT_BYTES"), 16_000_000, 64_000, 500_000_000)
  );
  return {
    defaultRoot,
    allowedRoots,
    host,
    port: numberFrom(portArg ?? productEnv("PORT") ?? process.env.PORT, isDawidRuntime() ? 8799 : 8787, 1, 65535),
    widgetDomain: widgetDomainFrom(widgetDomainArg ?? productEnv("WIDGET_DOMAIN")),
    authToken,
    requireHttpToken,
    bashMode: bashModeFrom(bashArg ?? productEnv("BASH_MODE")),
    bashRuntime: bashRuntimeFrom(bashRuntimeArg ?? productEnv("BASH_RUNTIME")),
    bashExecutable: bashExecutableFrom(bashExecutableArg ?? productEnv("BASH_EXECUTABLE")),
    gitExecutable: gitExecutableFrom(gitExecutableArg ?? productEnv("GIT_EXECUTABLE")),
    executionBackend,
    dockerExecutable: dockerExecutableFrom(productEnv("DOCKER_EXECUTABLE")),
    dockerImage,
    dockerMemoryMb: numberFrom(productEnv("DOCKER_MEMORY_MB"), 512, 64, 32_768),
    dockerCpus: decimalFrom(productEnv("DOCKER_CPUS"), 1, 0.1, 32),
    dockerPidsLimit: numberFrom(productEnv("DOCKER_PIDS_LIMIT"), 256, 16, 4_096),
    bashTranscript: bashTranscriptFrom(bashTranscriptArg ?? productEnv("BASH_TRANSCRIPT")),
    bashSessionId,
    requireBashSession,
    codexSessions: codexSessionsFrom(codexSessionsArg ?? productEnv("CODEX_SESSIONS")),
    codexDir: expandHome(codexDirArg || productEnv("CODEX_DIR") || path.join(os.homedir(), ".codex")),
    writeMode: writeModeFrom(writeArg ?? productEnv("WRITE_MODE")),
    toolMode: toolModeFrom(toolModeArg ?? productEnv("TOOL_MODE")),
    exposeAbsolutePaths: boolFrom(productEnv("EXPOSE_ABSOLUTE_PATHS"), false),
    inheritEnv: productEnv("INHERIT_ENV") === "1",
    maxReadBytes,
    maxWriteBytes: numberFrom(productEnv("MAX_WRITE_BYTES"), 1_000_000, 1_000, 10_000_000),
    maxOutputBytes,
    maxBashObservedOutputBytes,
    // Default hard cap is 10 minutes. Operators can raise up to 15 minutes.
    maxBashTimeoutMs: numberFrom(productEnv("MAX_BASH_TIMEOUT_MS"), 600_000, 1_000, 900_000),
    maxWorkspaceProcesses: numberFrom(productEnv("MAX_WORKSPACE_PROCESSES"), 8, 1, 64),
    maxProcessOutputBytes: numberFrom(productEnv("MAX_PROCESS_OUTPUT_BYTES"), 2_000_000, 64_000, 64_000_000),
    maxProcessReadBytes: numberFrom(productEnv("MAX_PROCESS_READ_BYTES"), 120_000, 4_000, 2_000_000),
    maxCheckOutputBytes: numberFrom(productEnv("MAX_CHECK_OUTPUT_BYTES"), maxOutputBytes, 4_000, 2_000_000),
    maxImportBytes: numberFrom(productEnv("MAX_IMPORT_BYTES"), 5_000_000, 1_000, 50_000_000),
    maxSearchResults: numberFrom(productEnv("MAX_SEARCH_RESULTS"), 200, 5, 2_000),
    maxHttpSessions: numberFrom(productEnv("MAX_HTTP_SESSIONS"), 128, 1, 512),
    httpSessionTtlMs: numberFrom(productEnv("HTTP_SESSION_TTL_MS"), 30 * 60_000, 60_000, 24 * 60 * 60_000),
    maxOperationBytes: numberFrom(productEnv("MAX_OPERATION_BYTES"), 20_000_000, 1_000, 200_000_000),
    maxOperationFiles: numberFrom(productEnv("MAX_OPERATION_FILES"), 128, 1, 2_048),
    maxOperationDurationMs: numberFrom(productEnv("MAX_OPERATION_DURATION_MS"), 600_000, 1_000, 900_000),
    maxOperationReceipts: numberFrom(productEnv("MAX_OPERATION_RECEIPTS"), 256, 8, 2_048),
    operationDir: expandHome(productEnv("OPERATION_DIR") || productDataDir("operations")),
    checkpointDir: expandHome(productEnv("CHECKPOINT_DIR") || productDataDir("checkpoints")),
    activityDir: expandHome(productEnv("ACTIVITY_DIR") || productDataDir("activity")),
    maxActivityRecords: numberFrom(productEnv("MAX_ACTIVITY_RECORDS"), 2000, 16, 20_000),
    maxActivityBytes: numberFrom(productEnv("MAX_ACTIVITY_BYTES"), 2_000_000, 4096, 50_000_000),
    projectTrustDir: expandHome(productEnv("TRUST_DIR") || productDataDir("trust")),
    hookTimeoutMs: numberFrom(productEnv("HOOK_TIMEOUT_MS"), 5_000, 100, 30_000),
    hookMaxOutputBytes: numberFrom(productEnv("HOOK_MAX_OUTPUT_BYTES"), 64_000, 1_024, 1_000_000),
    blockedGlobs: [...DEFAULT_BLOCKED_GLOBS, ...extraBlockedGlobs],
    contextDir: contextDirFrom(productEnv("CONTEXT_DIR")),
    toolCards: boolFrom(toolCardsArg ?? productEnv("TOOL_CARDS"), false),
    connectionTest: boolFrom(productEnv("CONNECTION_TEST"), false),
    allowGitPush: boolFrom(productEnv("ALLOW_GIT_PUSH"), false),
    codeGraphEnabled: boolFrom(productEnv("CODEGRAPH"), false),
    codeGraphExecutable: optionalCommand(productEnv("CODEGRAPH_EXECUTABLE"), "CODEXPRO_CODEGRAPH_EXECUTABLE"),
    codeGraphArgs: jsonStringArrayFrom(productEnv("CODEGRAPH_ARGS"), "CODEXPRO_CODEGRAPH_ARGS"),
    codeGraphMaxStaleMs: numberFrom(productEnv("CODEGRAPH_MAX_STALE_MS"), 15 * 60_000, 1_000, 7 * 24 * 60 * 60_000),
    lspEnabled: boolFrom(productEnv("LSP"), false),
    lspExecutable: optionalCommand(productEnv("LSP_EXECUTABLE"), "CODEXPRO_LSP_EXECUTABLE"),
    lspArgs: jsonStringArrayFrom(productEnv("LSP_ARGS"), "CODEXPRO_LSP_ARGS"),
    lspTimeoutMs: numberFrom(productEnv("LSP_TIMEOUT_MS"), 5_000, 500, 60_000),
    maxArchiveCompressedBytes: numberFrom(productEnv("MAX_ARCHIVE_COMPRESSED_BYTES"), 50_000_000, 64_000, 500_000_000),
    maxArchiveEntries: numberFrom(productEnv("MAX_ARCHIVE_ENTRIES"), 1_024, 1, 10_000),
    maxArchiveExpandedBytes: numberFrom(productEnv("MAX_ARCHIVE_EXPANDED_BYTES"), 100_000_000, 64_000, 1_000_000_000),
    maxArchiveCompressionRatio: numberFrom(productEnv("MAX_ARCHIVE_COMPRESSION_RATIO"), 100, 1, 10_000),
    maxDocumentBytes: numberFrom(productEnv("MAX_DOCUMENT_BYTES"), 20_000_000, 4_000, 200_000_000),
    maxDocumentOutputBytes: numberFrom(productEnv("MAX_DOCUMENT_OUTPUT_BYTES"), maxReadBytes, 1_000, 2_000_000),
    artifactExportEnabled: boolFrom(productEnv("ARTIFACT_EXPORT"), false),
    localServiceProbeEnabled: boolFrom(localServiceProbeArg ?? productEnv("LOCAL_SERVICE_PROBE"), false),
    maxExportBytes: numberFrom(productEnv("MAX_EXPORT_BYTES"), 5_000_000, 1_000, 50_000_000),
    goalsEnabled: boolFrom(productEnv("GOALS"), false),
    goalDir: expandHome(productEnv("GOAL_DIR") || productDataDir("goals")),
    jobDir: expandHome(productEnv("JOB_DIR") || productDataDir("jobs")),
    batchDir: expandHome(productEnv("BATCH_DIR") || productDataDir("batches")),
    maxGoals: numberFrom(productEnv("MAX_GOALS"), 128, 1, 1024),
    maxGoalTasks: numberFrom(productEnv("MAX_GOAL_TASKS"), 64, 1, 256),
    maxGoalWorkers: numberFrom(productEnv("MAX_GOAL_WORKERS"), 4, 1, 8),
    analysisEnabled: boolFrom(productEnv("ANALYSIS"), true),
    analysisLimits: {
      maxInventoryFiles: numberFrom(productEnv("ANALYSIS_MAX_INVENTORY_FILES"), DEFAULT_ANALYSIS_LIMITS.maxInventoryFiles, 100, 100_000),
      maxAnalyzedFiles: numberFrom(productEnv("ANALYSIS_MAX_ANALYZED_FILES"), DEFAULT_ANALYSIS_LIMITS.maxAnalyzedFiles, 10, 50_000),
      maxScannedBytes: numberFrom(productEnv("ANALYSIS_MAX_SCANNED_BYTES"), DEFAULT_ANALYSIS_LIMITS.maxScannedBytes, 1_000_000, 512 * 1024 * 1024),
      maxSymbols: numberFrom(productEnv("ANALYSIS_MAX_SYMBOLS"), DEFAULT_ANALYSIS_LIMITS.maxSymbols, 100, 1_000_000),
      maxRelationships: numberFrom(productEnv("ANALYSIS_MAX_RELATIONSHIPS"), DEFAULT_ANALYSIS_LIMITS.maxRelationships, 100, 2_000_000)
    },
  };
}
