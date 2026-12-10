import { cp, rm, readdir, stat } from "node:fs/promises";
await rm("dist", { recursive: true, force: true });
await cp("public", "dist", { recursive: true });
let bytes = 0;
async function count(path) {
  for (const file of await readdir(path)) {
    const target = path + "/" + file;
    const entry = await stat(target);
    if (entry.isDirectory()) await count(target);
    else bytes += entry.size;
  }
}
await count("dist");
console.log(
  `Built static site: ${bytes} bytes (uncompressed). No runtime dependencies.`,
);
