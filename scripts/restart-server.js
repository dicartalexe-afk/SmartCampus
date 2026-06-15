import { execSync, spawn } from "node:child_process";
import net from "node:net";

const PORT = Number(process.env.PORT || 4000);

function portInUse(port) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once("error", () => resolve(true));
    srv.once("listening", () => {
      srv.close(() => resolve(false));
    });
    srv.listen(port);
  });
}

function killPortWindows(port) {
  try {
    const out = execSync(`netstat -ano | findstr :${port}`, { encoding: "utf8" });
    const pids = new Set();
    for (const line of out.split("\n")) {
      if (!line.includes("LISTENING")) continue;
      const pid = line.trim().split(/\s+/).pop();
      if (pid && pid !== "0") pids.add(pid);
    }
    for (const pid of pids) {
      try {
        execSync(`taskkill /PID ${pid} /F`, { stdio: "ignore" });
        console.log(`Stopped process ${pid} on port ${port}`);
      } catch {
        /* ignore */
      }
    }
  } catch {
    /* no listener */
  }
}

async function main() {
  if (process.platform === "win32") {
    killPortWindows(PORT);
  }
  await new Promise((r) => setTimeout(r, 500));
  const busy = await portInUse(PORT);
  if (busy) {
    console.error(`Port ${PORT} is still in use. Close the old terminal or kill the process manually.`);
    process.exit(1);
  }
  console.log(`Starting SmartCampus backend on port ${PORT}...`);
  const child = spawn(process.execPath, ["server/index.js"], { stdio: "inherit", cwd: process.cwd() });
  child.on("exit", (code) => process.exit(code ?? 0));
}

main();
