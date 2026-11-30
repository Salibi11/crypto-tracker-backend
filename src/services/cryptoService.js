import axios from 'axios';
import Crypto from '../models/crypto.js';
import Alert from '../models/alert.js';
import User from '../models/user.js';
import {sendAlertEmail} from './emailService.js';

export async function checkAlert(coinName,currentPrice) {
    
    try {
        const now = new Date();
        
        const activeAlerts = await Alert.findAll({
            where: { coinName, status: "active" },
            include: [{ model: User, attributes: ['name', 'email'] }]
        });
        
        for(const alert of activeAlerts){
        //First we check the currentPrice by the cond
         const isTriggered = (alert.cond=="below" && currentPrice<=alert.targetPrice) ||
         (alert.cond=="above" && currentPrice>=alert.targetPrice);

         if(isTriggered) {
            await Alert.update({status:"triggered"},{where:{id:alert.id}});
            const userName = alert.User ? alert.User.name : alert.userId;
            console.log(`Alert is triggered sucessfully,${coinName} reached $${currentPrice} for user ${userName}`);
            if(alert.User) await sendAlertEmail(alert.User.email,alert.User.name,alert.coinName,alert.cond,alert.targetPrice,currentPrice);
            continue ; 
        }

        //Second, check the endTime
         if(alert.endTime && alert.endTime<now)
         {
            await Alert.update({status:"expired"},{where:{id:alert.id }});
          continue ;

         }
      

        }
    } catch (error) {
        console.log(error.message);
        
    }
}


export const fetchLiveCryptoPrices = async () => {
    try {
        // العملات التي نريد تتبعها في مشروعنا
        const coins = ['bitcoin', 'ethereum', 'solana'];
        
        // الرابط المجاني العادي الذي لا يطلب مفتاحاً مدفوعاً
        const baseUrl = 'https://api.coingecko.com/api/v3/simple/price';
        
        const requestParams = {
            ids: coins.join(','),
            vs_currencies: 'usd',
            include_market_cap: true,
            include_24hr_change: true
        };

        const url = `${baseUrl}?${new URLSearchParams(requestParams)}`;
        // إرسال الطلب الخارجي عبر axios
        const response = await axios.get(url);
        const data = response.data;

        // المرور على كل عملة وتحديث بياناتها في MongoDB
        for (const coin of coins) {
            if (data[coin]) {
                const coinData = {
                    coinId: coin,
                    coinName: coin.charAt(0).toUpperCase() + coin.slice(1), // تحويل أول حرف لكابيتال للاسم
                    symbol: coin === 'bitcoin' ? 'BTC' : coin === 'ethereum' ? 'ETH' : 'SOL',
                    currentPrice: data[coin].usd,
                    marketCap: data[coin].usd_market_cap,
                    priceChange24h: data[coin].usd_24h_change
                };

                // أمر تحديث احترافي: إذا كانت العملة موجودة يحدّثها، وإذا لم تكن موجودة ينشئها (upsert: true)
                //await Crypto.findOneAndUpdate({where:[{ coinId: coin },coinData,{upsert: true, new: true }]});
                // دالة upsert الجاهزة في Sequelize تنشئ السجل أو تحدثه تلقائياً
                await Crypto.upsert(coinData);
                await checkAlert(coinData.coinId,coinData.currentPrice);
            }
        }
        console.log('Live cryptocurrency prices fetched and updated in database successfully.');
    



    } catch (error) { console.error(`Error fetching crypto prices: ${error.message}`);}
    
};


