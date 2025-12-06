import express from 'express';
import {expireListings} from "../controllers/cronController.js";


const router = express.Router();

router.post('/expire_listings', expireListings);

export default router;