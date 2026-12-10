// Kept separate from server.js so tests can import the app without starting it
import express from "express";
import cors from "cors";
import distributorRoutes from "./routes/distributorRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/distributors", distributorRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;