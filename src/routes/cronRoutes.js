import express from 'express';
import {expireListings} from "../controllers/cronController.js";
import tokenVerify from "../middleware/tokenVerify.js";


const router = express.Router();

router.post('/expire_listings', tokenVerify, expireListings);

export default router;