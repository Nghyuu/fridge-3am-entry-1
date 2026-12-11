import { chmodSync, copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// "The Fridge at 3 A.M." — the leftovers hold their secret midnight
// meeting while the milk carton stands guard at the open door.
// The artwork (fridge.png, 1024x1024) is rendered from scene.html;
// this program simply delivers it as entry.png.

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1024 * 1024; // 1 MiB limit for the entry image

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) {
    throw new Error("MAKEFUN_OUTPUT_DIR is not set; refusing to guess an output directory");
  }

  // Resolve the bundled image relative to this file, never the CWD,
  // so the program works no matter where it is launched from.
  const here = dirname(fileURLToPath(import.meta.url));
  const source = join(here, "fridge.png");
  const dest = join(outDir, "entry.png");

  const bytes = readFileSync(source);
  if (bytes.length === 0 || bytes.length > MAX_BYTES) {
    throw new Error(`fridge.png is ${bytes.length} bytes; expected 1..${MAX_BYTES}`);
  }
  if (!bytes.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
    throw new Error("fridge.png does not start with a PNG signature");
  }

  mkdirSync(outDir, { recursive: true });
  copyFileSync(source, dest);
  try {
    chmodSync(dest, 0o644);
  } catch {
    // Best effort only: a failed chmod must not fail a good copy.
  }
}

main();
