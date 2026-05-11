import express from "express";
import cors from "cors";
import path from "path";
import apiRoutes from "./routes/index";

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "ngrok-skip-browser-warning"],
  credentials: true
}));

app.use(express.json());

app.use(
  "/assets",
  express.static(path.join(__dirname, "../public/assets"))
);

app.use("/api", apiRoutes);

export default app;