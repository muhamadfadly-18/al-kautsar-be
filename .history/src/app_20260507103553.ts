import express from "express";
import cors from "cors";
import path from "path";
import apiRoutes from "./routes/index";

const app = express();

app.use(cors({
  origin: true,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.options("*", cors());

app.use(express.json());

app.use(
  "/assets",
  express.static(path.join(__dirname, "../public/assets"))
);

app.use("/api", apiRoutes);

export default app;