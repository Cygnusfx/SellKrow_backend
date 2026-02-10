import express from 'express';
import {getMapBasedListings, getMapListings} from "../controllers/mapController.js";
import tokenVerify from "../middleware/tokenVerify.js";


const router = express.Router();


router.get('/get_map_posts', tokenVerify, getMapListings);
router.get('/search_map_based_posts', tokenVerify, getMapBasedListings);

export default router;