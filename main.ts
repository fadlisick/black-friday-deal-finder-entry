// Friday Radar entrypoint (Node 22, standard library only).
//
// Hands the static site in: copies app/ and screenshots/ from beside this
// file into the output directory and writes dossier.json with the vendored
// make.fun library. The output directory is /output in the grader and
// MAKEFUN_OUTPUT_DIR outside it. Two runs write byte-identical output:
// the copy is a plain recursive copy and buildDossier is deterministic.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function freshDir(path) {
  // Never remove the output directory itself: in the grader /output is a
  // root-owned bind mount and this program runs as uid 65534, so
  // rmSync(path) throws EACCES. Create it if missing, then clear only its
  // children so stale files from a previous run cannot linger.
  mkdirSync(path, { recursive: true });
  for (const child of readdirSync(path)) {
    rmSync(join(path, child), { recursive: true, force: true });
  }
}

function handIn() {
  freshDir(outputDir);
  cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });
  const shots = join(repoRoot, "screenshots");
  mkdirSync(join(outputDir, "screenshots"), { recursive: true });
  if (existsSync(shots)) {
    cpSync(shots, join(outputDir, "screenshots"), { recursive: true });
  }
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  verifyOutput(outputDir);
}

// Fail loudly instead of handing in a broken entry: a missing app
// entrypoint or an empty/corrupt dossier used to pass silently.
function verifyOutput(outputDir) {
  if (!existsSync(join(outputDir, "app", "index.html"))) {
    throw new Error(`output is missing app/index.html in ${outputDir}; check that app/ beside main.ts contains index.html`);
  }
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(join(outputDir, "dossier.json"), "utf8"));
  } catch (error) {
    throw new Error(`dossier.json in ${outputDir} is not valid JSON: ${error.message}`);
  }
  for (const key of ["schema", "text", "images", "cover"]) {
    if (!(key in parsed)) {
      throw new Error(`dossier.json in ${outputDir} is missing required key "${key}"; rebuild from a clean checkout`);
    }
  }
  if (typeof parsed.text !== "string" || parsed.text.length === 0) {
    throw new Error(`dossier.json in ${outputDir} has empty text; the app copy or dossier build produced nothing usable`);
  }
  if (!Array.isArray(parsed.images) || parsed.images.length === 0) {
    throw new Error(`dossier.json in ${outputDir} lists no screenshots; check screenshots/ beside main.ts`);
  }
}

handIn();
