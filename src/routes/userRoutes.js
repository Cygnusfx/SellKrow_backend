import express from 'express';
import {deleteUserById, updateAvatar, updateUser, userData} from "../controllers/userController.js";
import tokenVerify from "../middleware/tokenVerify.js";

const router = express.Router();

router.post('/getUser', tokenVerify, userData);
router.post('/update', tokenVerify, updateUser)
router.post('/update_avatar', tokenVerify, updateAvatar)
router.delete('/delete_user', tokenVerify, deleteUserById);

export default router;