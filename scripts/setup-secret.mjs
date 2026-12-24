import { readFileSync, appendFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const text = readFileSync(".env", "utf8");

if (/^\s*(?:export\s+)?AUTH_SECRET\s*=/m.test(text)) {
  console.log("AUTH_SECRET sudah tersedia.");
} else {
  const secret = randomBytes(32).toString("hex");

  appendFileSync(".env", `\nAUTH_SECRET=${secret}\n`);

  console.log("AUTH_SECRET berhasil ditambahkan ke .env");
}
