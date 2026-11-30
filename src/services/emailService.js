import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host : process.env.SMTP_HOST ,
    port : process.env.SMTP_PORT ,
    auth : {
        user : process.env.EMAIL_USER ,
        pass : process.env.EMAIL_PASS
    }
});

export const sendAlertEmail = async (toEmail, userName, coinName, cond, targetPrice, currentPrice) => {
    try {
        await transporter.sendMail({
            from: `"CryptoTracker" <${process.env.EMAIL_USER}>`,
            to: toEmail,
            subject: `Price Alert: ${coinName.toUpperCase()} reached $${currentPrice}`,
            html: `<h3>Hello ${userName},</h3><p>${coinName} is now ${cond} $${targetPrice}. Current price: $${currentPrice}.</p>`,
        });
        console.log(`Email sent to ${toEmail}`);
    } catch (error) {
        console.error(`Email error: ${error.message}`);
    }
};