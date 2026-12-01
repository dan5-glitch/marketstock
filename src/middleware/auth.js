const crypto = require("node:crypto");
const { AppError } = require("../errors");

// Session tokens live in memory, so they reset when the server restarts.
const sessions = new Map();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const attempt = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(attempt, Buffer.from(hash, "hex"));
}

function login(db) {
  return (req, res) => {
    const { phone, password } = req.body ?? {};
    const user = db.prepare("SELECT * FROM users WHERE phone = ?").get(phone ?? "");
    // Same message for both failures so attackers cannot tell which one was wrong
    if (!user || typeof password !== "string" || !verifyPassword(password, user.password_hash)) {
      throw new AppError(401, "BAD_LOGIN", "Wrong phone or password");
    }
    const token = crypto.randomBytes(24).toString("hex");
    sessions.set(token, { id: user.id, name: user.name, role: user.role });
    res.json({ token, user: { id: user.id, name: user.name, role: user.role } });
  };
}

function authenticate() {
  return (req, res, next) => {
    const header = req.get("Authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    const user = sessions.get(token);
    if (!user) throw new AppError(401, "UNAUTHORIZED", "Log in first");
    req.user = user;
    next();
  };
}

function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      throw new AppError(403, "FORBIDDEN", `Only the ${role} can do this`);
    }
    next();
  };
}

module.exports = { hashPassword, login, authenticate, requireRole };
