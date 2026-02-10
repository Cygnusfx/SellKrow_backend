import express from 'express';
import {createUser} from '../controllers/registerController.js'
import tokenVerify from "../middleware/tokenVerify.js";


const router = express.Router();

router.post('/create', tokenVerify, createUser);

export default router;