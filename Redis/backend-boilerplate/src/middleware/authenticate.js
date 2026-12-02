import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { User } from "../models/user.js";

export async function authenticate(req, res, next) {
  const authorization = req.get("authorization");
  const [scheme, token, ...extraParts] = authorization?.trim().split(/\s+/) ?? [];

  if (scheme !== "Bearer" || !token || extraParts.length > 0) {
    return res.status(401).json({ message: "Authentication required" });
  }

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  if (typeof payload === "string" || typeof payload.sub !== "string") {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  const user = await User.findById(payload.sub).select("name email");
  if (!user) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  req.user = user;
  next();
}
