import os from "node:os";
import path from "node:path";

/** Product boundary: never accept a CodexPro process configuration in a Dawid runtime. */
export function isDawidRuntime(): boolean {
  return process.env.DAWID_PRODUCT === "1" || process.env.VPS_PRODUCT === "1";
}

export function productHome(): string {
  if (!isDawidRuntime()) {
    return path.resolve(process.env.CODEXPRO_HOME || path.join(os.homedir(), ".codexpro"));
  }
  if (process.env.VPS_PRODUCT === "1") return path.resolve(process.env.VPS_HOME || path.join(os.homedir(), ".local", "share", "CodexPro-VPS"));
  const localData = process.env.LOCALAPPDATA ||
    (process.platform === "win32" ? path.join(os.homedir(), "AppData", "Local") : path.join(os.homedir(), ".local", "share"));
  return path.resolve(process.env.DAWID_HOME || process.env.CODEXPRO_HOME || path.join(localData, "CodexPro-Dawid"));
}

/** Native DAWID_* lookup; legacy variables are ignored except explicit CODEXPRO_HOME. */
export function productEnv(suffix: string): string | undefined {
  if (process.env.VPS_PRODUCT === "1") {
    if (suffix === "HOME") return process.env.VPS_HOME;
    return process.env["VPS_" + suffix];
  }
  if (isDawidRuntime()) {
    if (suffix === "HOME") return process.env.DAWID_HOME ?? process.env.CODEXPRO_HOME;
    return process.env["DAWID_" + suffix];
  }
  return process.env["CODEXPRO_" + suffix];
}

export function productDataDir(name: string): string {
  return path.join(productHome(), name);
}
