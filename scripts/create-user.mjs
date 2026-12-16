import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import { createInterface } from "node:readline";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Missing required environment variable: DATABASE_URL");
}

function ask(question) {
  const terminal = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    terminal.question(question, (answer) => {
      terminal.close();
      resolve(answer.trim());
    });
  });
}

function askSecret(question) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== "function") {
    throw new Error("Create an account from an interactive terminal.");
  }

  return new Promise((resolve, reject) => {
    const passwordBytes = [];
    const input = process.stdin;

    process.stdout.write(question);
    input.setRawMode(true);
    input.resume();

    function finish(error) {
      input.removeListener("data", onData);
      input.setRawMode(false);
      input.pause();
      process.stdout.write("\n");
      if (error) reject(error);
      else resolve(Buffer.from(passwordBytes).toString("utf8"));
    }

    function onData(buffer) {
      for (const byte of buffer) {
        if (byte === 3) {
          finish(new Error("Account creation cancelled."));
          return;
        }
        if (byte === 13 || byte === 10) {
          finish();
          return;
        }
        if (byte === 127 || byte === 8) {
          const removedByte = passwordBytes.pop();
          if (removedByte !== undefined && (removedByte & 0xc0) === 0x80) {
            while (
              passwordBytes.length > 0 &&
              (passwordBytes[passwordBytes.length - 1] & 0xc0) === 0x80
            ) {
              passwordBytes.pop();
            }
            passwordBytes.pop();
          }
        } else if (byte >= 32) {
          passwordBytes.push(byte);
        }
      }
    }

    input.on("data", onData);
  });
}

const slotText = await ask("Account slot (1 or 2): ");
const slot = Number(slotText);
if (slot !== 1 && slot !== 2) {
  throw new Error("Account slot must be 1 or 2.");
}

const displayName = await ask("Display name: ");
if (displayName.length < 1 || displayName.length > 80) {
  throw new Error("Display name must have 1 to 80 characters.");
}

const email = (await ask("Email: ")).toLowerCase();
if (
  email.length > 254 ||
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
) {
  throw new Error("Enter a valid email address.");
}

const password = await askSecret("Password (hidden, at least 12 characters): ");
if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
  throw new Error("Password must be at least 12 characters and at most 72 bytes.");
}

const confirmation = await askSecret("Confirm password: ");
if (password !== confirmation) {
  throw new Error("Passwords do not match.");
}

const sql = neon(connectionString);
const existing = await sql.query(
  "SELECT slot FROM blog_users WHERE slot = $1 OR email = $2 LIMIT 1",
  [slot, email],
);
if (existing.length > 0) {
  throw new Error("That account slot or email is already in use.");
}

const passwordHash = await bcrypt.hash(password, 12);
await sql.query(
  `INSERT INTO blog_users (slot, email, display_name, password_hash)
   VALUES ($1, $2, $3, $4)`,
  [slot, email, displayName, passwordHash],
);

console.log(`Created account in slot ${slot}.`);
