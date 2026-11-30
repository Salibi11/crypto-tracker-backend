import cron from 'node-cron';
import { fetchLiveCryptoPrices } from './cryptoService.js';

let isRunning = false;

export const startCronJobs = () =>
{
    // إعداد المنبه (يشتغل مرة واحدة عند إقلاع السيرفر ليجدول المهام)
    cron.schedule('*/5 * * * *', async () =>
    {
        
        if (isRunning) {
            console.log('previous func is still running. Skipping this cycle.');
            return; }
        

        try {isRunning = true;
            console.log(' Cron Job Triggered: Starting auto-update for crypto prices...');
            await fetchLiveCryptoPrices();}

         finally {  // 4. فتح القفل دائماً هنا بعد انتهاء الدالة تماماً (سواء نجحت أو فشلت)
            isRunning = false; }
    });
};
