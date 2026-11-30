import express from 'express';

import { getAllCryptos, getCryptoById } from '../controllers/cryptoController.js';

const router = express.Router();

router.get('/', getAllCryptos);       

router.get('/:coinId', getCryptoById);  

export default router;
