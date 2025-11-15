import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;

// Path to users.json
const USERS_FILE = path.join(__dirname, "users.json");

// Middlewares
app.use(cors({
  origin: "*", // for now allow all (you can restrict later)
}));
app.use(express.json());

// Helper: read users from file
function readUsersFile() {
  try {
    const data = fs.readFileSync(USERS_FILE, "utf-8");
    const parsed = JSON.parse(data);
    return parsed.users || [];
  } catch (err) {
    console.error("Error reading users file:", err);
    return [];
  }
}

// Helper: write users to file
function writeUsersFile(users) {
  const data = { users };
  fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2), "utf-8");
}

// Simple health check
app.get("/", (req, res) => {
  res.json({ status: "EduWin backend running" });
});

/**
 * POST /api/signup
 * body: { username, password }
 */
app.post("/api/signup", (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }

  const users = readUsersFile();

  const existing = users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );
  if (existing) {
    return res.status(409).json({ error: "Username already exists" });
  }

  const newUser = { username, password }; // NOTE: plain text (simple demo)
  users.push(newUser);

  writeUsersFile(users);

  return res.json({ success: true, username });
});

/**
 * POST /api/login
 * body: { username, password }
 */
app.post("/api/login", (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }

  const users = readUsersFile();

  const user = users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );

  if (!user || user.password !== password) {
    return res.status(401).json({ error: "Invalid username or password" });
  }

  // Very simple: no JWT / token, just confirm success
  return res.json({ success: true, username: user.username });
});

// Start server
app.listen(PORT, () => {
  console.log(`EduWin backend running on http://localhost:${PORT}`);
});
