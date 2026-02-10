import express from "express";
import {changePassword} from "../controllers/changePassController.js";
import tokenVerify from "../middleware/tokenVerify.js";


const router = express.Router();

router.post('/update', tokenVerify, changePassword);
export default router;