import "dotenv/config";

const jwtSecret = process.env.JWT_SECRET;
const port = process.env.PORT === undefined ? 3000 : Number(process.env.PORT);

if (!jwtSecret || Buffer.byteLength(jwtSecret) < 32) {
  throw new Error(
    "JWT_SECRET must be set to a random value of at least 32 bytes",
  );
}

if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI must be set");
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

export const config = {
  port,
  mongoUri: process.env.MONGO_URI,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
};
