import { existsSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

// dist 根放门户，dist/console 放控制台。两个包都往这里写，
// 门户那边没法开 emptyOutDir（一开就把 console 删了），
// 所以每次构建前手动清一遍根目录，console 子目录留着——
// 它自己构建时会清自己那层
const dist = fileURLToPath(new URL("../dist", import.meta.url));
if (!existsSync(dist)) process.exit(0);

for (const name of readdirSync(dist)) {
  if (name === "console") continue;
  rmSync(`${dist}/${name}`, { recursive: true, force: true });
}
