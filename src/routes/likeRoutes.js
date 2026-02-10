import express from 'express';
import {likePost} from "../controllers/likeController.js";
import tokenVerify from "../middleware/tokenVerify.js";


const router = express.Router();

router.post('/like_post', tokenVerify, likePost);

export default router;