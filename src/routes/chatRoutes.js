import express from "express";
import {deleteConversation, getChats} from "../controllers/chatController.js";
import tokenVerify from "../middleware/tokenVerify.js";

const router = express.Router();


router.get("/", tokenVerify, getChats);
router.delete("/delete", tokenVerify, deleteConversation);

export default router;