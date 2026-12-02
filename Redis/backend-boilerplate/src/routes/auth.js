import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { authenticate } from "../middleware/authenticate.js";
import { User } from "../models/user.js";

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const bcryptMaxPasswordBytes = 72;

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
    return res.status(400).json({ message: "Name is required and must be at most 100 characters" });
  }

  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !emailPattern.test(email.trim())
  ) {
    return res.status(400).json({ message: "A valid email address is required" });
  }

  if (
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > bcryptMaxPasswordBytes
  ) {
    return res.status(400).json({
      message: "Password must be at least 8 characters and no more than 72 UTF-8 bytes",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.exists({ email: normalizedEmail });
  if (existingUser) {
    return res.status(409).json({ message: "An account with that email already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
  });

  const token = jwt.sign({}, config.jwtSecret, {
    algorithm: "HS256",
    subject: user.id,
    expiresIn: config.jwtExpiresIn,
  });

  return res.status(201).json({
    message: "Account created",
    user: { id: user.id, name: user.name, email: user.email },
    token,
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }

  if (Buffer.byteLength(password, "utf8") > bcryptMaxPasswordBytes) {
    return res.status(400).json({ message: "Password must be no more than 72 UTF-8 bytes" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  const passwordMatches = user && await bcrypt.compare(password, user.password);
  if (!passwordMatches) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = jwt.sign({}, config.jwtSecret, {
    algorithm: "HS256",
    subject: user.id,
    expiresIn: config.jwtExpiresIn,
  });

  return res.status(200).json({
    message: "Logged in",
    user: { id: user.id, name: user.name, email: user.email },
    token,
  });
});

router.get("/me", authenticate, (req, res) => {
  res.status(200).json({ user: req.user });
});

export default router;
