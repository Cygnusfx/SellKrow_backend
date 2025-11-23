import express from 'express';
import {getMapBasedListings, getMapListings} from "../controllers/mapController.js";


const router = express.Router();


router.get('/get_map_posts', getMapListings);
router.get('/search_map_based_posts', getMapBasedListings);

export default router;