import axios from 'axios';
import Crypto from '../models/crypto.js';
import Alert from '../models/alert.js';
import User from '../models/user.js';
import { sendAlertEmail } from './emailService.js';

export async function checkAlert(coinName, currentPrice) {
    try {
        const now = new Date();
        const numericCurrentPrice = Number(currentPrice);
        const grace = 2 * 60 * 1000;

        const activeAlerts = await Alert.findAll({
            where: { coinName, status: "active" },
            include: [{ model: User, attributes: ['name', 'email'] }]
        });

        for (const alert of activeAlerts) {

            const endTime = alert.endTime ? new Date(alert.endTime) : null;

            if (endTime && (now.getTime() > endTime.getTime() + grace) ) {
                await Alert.update({ status: "expired" }, { where: { id: alert.id } });
                continue;
            }
            
            //if the alert into the grace time , it will be considerd as normal alert

            const isTriggered =
                (alert.cond === "below" && numericCurrentPrice <= targetPrice) ||
                (alert.cond === "above" && numericCurrentPrice >= targetPrice);

            if (isTriggered) {
                await Alert.update({ status: "triggered" }, { where: { id: alert.id } });
                const userName = alert.User ? alert.User.name : alert.userId;
                console.log(`Alert triggered successfully: ${coinName} reached $${numericCurrentPrice} for user ${userName}`);

                if (alert.User) {
                    try {
                        await sendAlertEmail(
                            alert.User.email,
                            alert.User.name,
                            alert.coinName,
                            alert.cond,
                            targetPrice,
                            numericCurrentPrice
                        );
                    } catch (emailError) {
                        console.error(`Failed to send email to ${alert.User.email}:`, emailError.message);
                    }
                }
                continue;
            }

    
            if (endTime && ( now.getTime() >= endTime.getTime()) ) {
                await Alert.update({ status: "expired" }, { where: { id: alert.id } });
            }
        }
    } catch (error) {
        console.error("Check Alert Error:", error.message);
    }
}


export const fetchLiveCryptoPrices = async () => {
    try {
        const coins = ['bitcoin', 'ethereum', 'solana'];
        const baseUrl = 'https://api.coingecko.com/api/v3/simple/price';

        // تمرير params مباشرة عبر axios مع مهلة انتظار 10 ثوانٍ
        const response = await axios.get(baseUrl, {
            params: {
                ids: coins.join(','),
                vs_currencies: 'usd',
                include_market_cap: true,
                include_24hr_change: true
            },
            timeout: 10000
        });

        const data = response.data;

        for (const coin of coins) {
            if (data[coin]) {
                const coinData = {
                    coinId: coin,
                    coinName: coin.charAt(0).toUpperCase() + coin.slice(1),
                    symbol: coin === 'bitcoin' ? 'BTC' : coin === 'ethereum' ? 'ETH' : 'SOL',
                    currentPrice: data[coin].usd,
                    marketCap: data[coin].usd_market_cap,
                    priceChange24h: data[coin].usd_24h_change
                };

                await Crypto.upsert(coinData);
                await checkAlert(coinData.coinId, coinData.currentPrice);
            }
        }
        console.log('Live cryptocurrency prices fetched and updated in database successfully.');
    } catch (error) {
        console.error(`Error fetching crypto prices: ${error.message}`);
    }
};
