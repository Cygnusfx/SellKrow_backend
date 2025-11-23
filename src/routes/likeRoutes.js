import express from 'express';
import {likePost} from "../controllers/likeController.js";


const router = express.Router();

router.post('/like_post', likePost);

export default router;