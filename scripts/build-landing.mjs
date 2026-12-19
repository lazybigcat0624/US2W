// Builds the playable web demo into landing/play so the landing page can be deployed as one folder.
// Usage: npm run landing:build
import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";

const out = "landing/play";
rmSync(out, { recursive: true, force: true });
const r = spawnSync(
  process.execPath,
  ["--max-old-space-size=8192", "./node_modules/expo/bin/cli", "export", "--platform", "web", "--output-dir", out, "--clear"],
  { stdio: "inherit", env: { ...process.env, EXPO_WEB_BASE_URL: "/play" } },
);
process.exit(r.status ?? 1);
