import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import userRoutes from "./src/routes/userRoutes.js";
import registerRoutes from "./src/routes/registerRoutes.js";
import loginRoutes from "./src/routes/loginRouter.js";

const app = express();

dotenv.config();

app.use(cors());
app.use(express.json());

app.use("/api/register", registerRoutes);
app.use("/api/login", loginRoutes);
app.use("/api/user", userRoutes);

app.get("/", (req, res) => {
  res.send("Backend is working fine!");
});

app.get("/api", (req, res) => {
  res.send("Api mast chal reh h!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
