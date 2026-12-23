import { randomBytes, scryptSync } from "node:crypto";

process.stdout.write("Enter a strong admin password: ");
if (!process.stdin.isTTY) {
  process.stderr.write("Run this command in an interactive terminal.\n");
  process.exit(1);
}
process.stdin.setRawMode(true);
process.stdin.resume();
let password = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", key => {
  if (key === "\u0003") process.exit(130);
  if (key === "\r" || key === "\n") {
    process.stdin.setRawMode(false);
    process.stdout.write("\n");
    if (password.length < 16) { process.stderr.write("Use at least 16 characters.\n"); process.exit(1); }
    const salt = randomBytes(16);
    const hash = scryptSync(password, salt, 64);
    process.stdout.write(`ADMIN_PASSWORD_HASH=${salt.toString("hex")}:${hash.toString("hex")}\n`);
    process.stdout.write(`ADMIN_SESSION_SECRET=${randomBytes(48).toString("base64url")}\n`);
    password = "";
    process.exit(0);
  }
  if (key === "\u007f" || key === "\b") { password = password.slice(0, -1); return; }
  if (key.length === 1 && key >= " ") password += key;
});
