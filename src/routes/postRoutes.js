import express from 'express';
import {
    createListing,
    deletePostById,
    getHomePosts,
    getPostById,
    updateListingStatus
} from "../controllers/postController.js";
import tokenVerify from "../middleware/tokenVerify.js";

const router = express.Router();

router.post('/create', tokenVerify, createListing);
router.get('/home_posts', tokenVerify, getHomePosts)
router.get('/get_post_id', tokenVerify, getPostById);
router.delete('/delete', tokenVerify, deletePostById);
router.post('/updateStatus', tokenVerify, updateListingStatus);

export default router;