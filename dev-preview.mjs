import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.join(root, "backend");
const nodeModules = path.join(root, "node_modules");
let webProcess;
let stopping = false;
let exitCode = 0;

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  exitCode = code;
  if (webProcess?.pid) {
    if (process.platform === "win32") {
      const killer = spawn("taskkill", ["/PID", String(webProcess.pid), "/T", "/F"], {
        stdio: "ignore",
        windowsHide: true,
      });
      killer.on("error", () => webProcess.kill());
    } else {
      webProcess.kill("SIGTERM");
    }
  }
  const forceExit = setTimeout(() => process.exit(exitCode), 1500);
  forceExit.unref();
}

process.once("SIGINT", () => stop(0));
process.once("SIGTERM", () => stop(0));

process.env.PORT = "3001";
process.env.CLIENT_ORIGIN = "http://127.0.0.1:5174";
process.chdir(backendDir);
await import(pathToFileURL(path.join(backendDir, "dist", "server.js")).href);

webProcess = spawn(
  process.execPath,
  [
    path.join(nodeModules, "vite", "bin", "vite.js"),
    "--host", "127.0.0.1",
    "--port", "5174",
    "--strictPort",
  ],
  {
    cwd: path.join(root, "frontend"),
    env: { ...process.env, PORT: "5174" },
    stdio: "inherit",
    windowsHide: true,
  },
);

webProcess.once("error", (error) => {
  console.error(`[web] failed to start: ${error.message}`);
  stop(1);
});
webProcess.once("exit", (code, signal) => {
  if (!stopping) {
    console.error(`[web] exited${signal ? ` (${signal})` : ` with code ${code ?? 1}`}`);
    stop(code ?? 1);
  }
});
