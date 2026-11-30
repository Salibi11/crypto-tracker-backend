import Crypto from "../models/crypto.js";



export async function getAllCryptos(_req,res) {
    try {
        const Cryptos = await Crypto.findAll();
        return res.status(200).json(Cryptos);
    } catch (error) {
        console.log(error.message);
        return  res.status(500).json(`Error during fetching`);
    }
}

export const getCryptoById = async (req, res) => {
    try {
        const coinId = req.params.coinId;
        const crypto = await Crypto.findOne({where:{ coinId: coinId.toLowerCase() }});

        if (!crypto) {
            return res.status(404).json({ message: 'Cryptocurrency not found' });
        }

        return res.status(200).json(crypto);
    } catch {
        return res.status(500).json({ message: 'Error fetching cryptocurrency details' });
    }
};