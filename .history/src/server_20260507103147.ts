import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import cors from "cors";

const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: "*"
}));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});