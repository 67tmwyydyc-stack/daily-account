// Offline only. Compare normalized SQL bytes so Windows checkouts match Git.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const directory = path.join(import.meta.dirname, "../supabase/migrations");
const inventory = JSON.parse(fs.readFileSync(new URL("../docs/release/migration-inventory.json", import.meta.url), "utf8"));
const migrations = fs.readdirSync(directory).filter(file => file.endsWith(".sql")).sort()
  .map(file => {
    const bytes = Buffer.from(fs.readFileSync(path.join(directory, file), "utf8").replaceAll("\r\n", "\n"));
    return { file, sha256: createHash("sha256").update(bytes).digest("hex"), bytes: bytes.length };
  });

if (process.argv.includes("--print")) {
  console.log(JSON.stringify({ ...inventory, hashFormat:"UTF-8 LF", migrationCount:migrations.length, migrations }, null, 2));
} else {
  assert.equal(inventory.hashFormat, "UTF-8 LF");
  assert.equal(inventory.migrationCount, migrations.length);
  assert.deepEqual(inventory.migrations, migrations);
  console.log("本地迁移清单匹配", migrations.length);
}
