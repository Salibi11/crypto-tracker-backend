import express from 'express';
import {refreshToken, Logout ,signIn, signUp ,upgrade} from '../controllers/userController.js'; 
import { guard } from '../middlewares/guard.js';

const router = express.Router();

router.post('/register', signUp);

router.post('/login', signIn);

router.patch('/upgrade',guard,upgrade);

router.post('/logout',guard, Logout);

router.post('/refreshToken', refreshToken);

export default router;
