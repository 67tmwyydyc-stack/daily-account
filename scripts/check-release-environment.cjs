const fs = require("node:fs");

const required = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "BOOK_PIN_SECRET",
];

const optional = [
  "CLAIM_APP_ORIGIN",
  "SECURITY_HEALTH_CRON_SECRET",
];

const keys = new Set();

if (fs.existsSync(".env.local")) {
  const source = fs.readFileSync(".env.local", "utf8");

  for (const line of source.split(/\r?\n/)) {
    const match = line.match(
      /^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.+)$/
    );

    if (match && !/^["']?["']?$/.test(match[2].trim())) {
      keys.add(match[1]);
    }
  }
}

function exists(key) {
  return Boolean(process.env[key]) || keys.has(key);
}

for (const key of required) {
  console.log(
    `${key}: ${exists(key) ? "PRESENT" : "CHECK REQUIRED"}`
  );
}

for (const key of optional) {
  console.log(
    `${key}: ${exists(key) ? "PRESENT" : "NOT CONFIGURED"}`
  );
}

console.log("No environment values printed.");
