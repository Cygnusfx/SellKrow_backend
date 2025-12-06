import express from 'express';
import {createListing, deletePostById, getHomePosts, getPostById} from "../controllers/postController.js";

const router = express.Router();

router.post('/create', createListing);
router.get('/home_posts', getHomePosts)
router.get('/get_post_id', getPostById);
router.delete('/delete', deletePostById);

export default router;