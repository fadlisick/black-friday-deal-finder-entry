// Friday Radar entrypoint (Node 22, standard library only).
//
// Hands the static site in: copies app/ and screenshots/ from beside this
// file into the output directory and writes dossier.json with the vendored
// make.fun library. The output directory is /output in the grader and
// MAKEFUN_OUTPUT_DIR outside it. Two runs write byte-identical output:
// the copy is a plain recursive copy and buildDossier is deterministic.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function freshDir(path) {
  rmSync(path, { recursive: true, force: true });
  mkdirSync(path, { recursive: true });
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
}

handIn();
