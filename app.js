import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import userRoutes from "./src/routes/userRoutes.js";
import registerRoutes from "./src/routes/registerRoutes.js";
import loginRoutes from "./src/routes/loginRouter.js";
import postRoutes from "./src/routes/postRoutes.js";
import likeRoutes from "./src/routes/likeRoutes.js";
import mapRoutes from "./src/routes/mapRoutes.js";
import cronRoutes from "./src/routes/cronRoutes.js";
import chatRoutes from "./src/routes/chatRoutes.js";
import messageRoutes from "./src/routes/messageRoutes.js";
import changePasswordRoutes from "./src/routes/changePasswordRoutes.js";


export const app = express();

dotenv.config();

app.use(cors());
app.use(express.json());

app.use("/api/register", registerRoutes);
app.use("/api/login", loginRoutes);
app.use("/api/user", userRoutes);
app.use("/api/post", postRoutes);
app.use("/api/like", likeRoutes);
app.use("/api/map", mapRoutes);
app.use("/api/cron", cronRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/msg", messageRoutes);
app.use("/api/change_password", changePasswordRoutes);

app.get("/", (req, res) => {
    res.send("Backend is working fine!");
});

app.get("/api", (req, res) => {
    res.send("Api mast chal reh h!");
});

// const PORT = process.env.PORT || 5000;

// app.listen(PORT, () => {
//     console.log(`Server is running on port ${PORT}`);
// });
