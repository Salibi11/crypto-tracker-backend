import Crypto from "../models/crypto.js";

export async function getAllCryptos(_req, res) {
    try {
        const cryptos = await Crypto.findAll();
        return res.status(200).json(cryptos);
    } catch (error) {
        console.error("Get All Cryptos Error:", error.message);
        return res.status(500).json({ message: "Error during fetching" });
    }
}

export const getCryptoById = async (req, res) => {
    try {
        const coinId = req.params?.coinId?.trim();
        if (!coinId) {
            return res.status(400).json({ message: "Coin ID is required" });
        }

        const crypto = await Crypto.findOne({ 
            where: { coinId: coinId.toLowerCase() } 
        });

        if (!crypto) {
            return res.status(404).json({ message: "Cryptocurrency not found" });
        }

        return res.status(200).json(crypto);
    } catch (error) {
        console.error("Get Crypto By ID Error:", error.message);
        return res.status(500).json({ message: "Error fetching cryptocurrency details" });
    }
};
