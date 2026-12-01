import nodemailer from "nodemailer";

const port = Number(process.env.SMTP_PORT) || 587;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: port,
  secure: port === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendAlertEmail = async (
  toEmail,
  userName,
  coinName,
  cond,
  targetPrice,
  currentPrice,
) => {
  try {
    const formattedCoin = coinName.toUpperCase();

    await transporter.sendMail({
      from: `"CryptoTracker" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: `Price Alert: ${formattedCoin} reached $${currentPrice}`,
      html: `
                <h3>Hello ${userName},</h3>
                <p>Your price alert for <strong>${formattedCoin}</strong> has been triggered!</p>
                <p>Condition: <strong>${cond} $${targetPrice}</strong></p>
                <p>Current Price: <strong>$${currentPrice}</strong></p>
            `,
    });

    console.log(`Email sent to ${toEmail}`);
   
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error(`Email error: ${error.message}`);
    throw error;
  }
};
