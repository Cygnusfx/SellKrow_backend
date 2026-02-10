import express from 'express';
import {deleteMessageById} from "../controllers/messageController.js";
import tokenVerify from "../middleware/tokenVerify.js";


const router = express.Router();


router.delete('/delete', tokenVerify, deleteMessageById);


export default router;