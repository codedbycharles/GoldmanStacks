import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { healthRouter } from "./routes/health.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { quoteRouter } from "./routes/quote.routes.js";

export const app = express();

// Trust Cloud Run reverse proxy in production
if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(helmet());

app.use(
  cors({
    origin: [env.FRONTEND_ORIGIN],
  }),
);

app.use(express.json());

app.use("/health", healthRouter);
app.use("/auth", authRouter);
app.use("/quotes", quoteRouter);
