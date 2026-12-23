// Builds the playable web demo into landing/play so the landing page can be deployed as one folder.
// Usage: npm run landing:build
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const out = "landing/play";
rmSync(out, { recursive: true, force: true });
const r = spawnSync(
  process.execPath,
  ["--max-old-space-size=8192", "./node_modules/expo/bin/cli", "export", "--platform", "web", "--output-dir", out, "--clear"],
  { stdio: "inherit", env: { ...process.env, EXPO_WEB_BASE_URL: "/play" } },
);
if (r.status !== 0) process.exit(r.status ?? 1);

// Expo exports package assets (the icon fonts) under assets/node_modules/, but Vercel
// never uploads folders named node_modules, so every icon rendered as an empty box.
// Move them to assets/vendor/ and point the bundle at the new path.
const from = join(out, "assets", "node_modules");
if (existsSync(from)) {
  renameSync(from, join(out, "assets", "vendor"));

  const walk = (dir) =>
    readdirSync(dir).flatMap((name) => {
      const p = join(dir, name);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });

  let rewritten = 0;
  for (const file of walk(out).filter((f) => /\.(js|html|css|json|map)$/.test(f))) {
    const text = readFileSync(file, "utf8");
    if (!text.includes("/assets/node_modules/")) continue;
    writeFileSync(file, text.replaceAll("/assets/node_modules/", "/assets/vendor/"));
    rewritten++;
  }
  console.log(`Moved package assets to ${out}/assets/vendor (${rewritten} file(s) updated).`);
}
