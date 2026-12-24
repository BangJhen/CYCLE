import { spawnSync } from "node:child_process";

const res = spawnSync(process.execPath, ["scripts/init-db.mjs", "--reset"], {
  stdio: "inherit",
});
process.exit(res.status ?? 0);
