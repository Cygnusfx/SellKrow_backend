import express from 'express';
import {updateAvatar, updateUser, userData} from "../controllers/userController.js";

const router = express.Router();

router.post('/getUser', userData);
router.post('/update', updateUser)
router.post('/update_avatar', updateAvatar)

export default router;