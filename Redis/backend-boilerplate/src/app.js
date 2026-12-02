import express from "express";
import helmet from "helmet";
import authRoutes from "./routes/auth.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const app = express();

app.use(helmet());
app.use(express.json({ limit: "10kb" }));

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
