import nodemailer from 'nodemailer';
import dotenv     from 'dotenv';
dotenv.config();

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// ─────────────────────────────────────
// Send price alert email
// ─────────────────────────────────────
export const sendPriceAlertEmail = async ({
  toEmail,
  userName,
  coinName,
  coinSymbol,
  targetPrice,
  currentPrice,
  condition
}) => {
  const isAbove    = condition === 'ABOVE';
  const arrow      = isAbove ? '📈' : '📉';
  const condLabel  = isAbove ? 'risen above' : 'fallen below';
  const priceColor = isAbove ? '#10B981' : '#EF4444';

  const mailOptions = {
    from:    `"CryptoSphere AI" <${process.env.EMAIL_USER}>`,
    to:      toEmail,
    subject: `${arrow} ${coinSymbol} Price Alert Triggered!`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#0d1117;font-family:Arial,sans-serif;">
  <div style="max-width:500px;margin:0 auto;padding:32px 16px;">

    <!-- Header -->
    <div style="text-align:center;margin-bottom:32px;">
      <div style="display:inline-flex;align-items:center;gap:8px;">
        <div style="width:36px;height:36px;background:#3B82F6;border-radius:50%;display:flex;align-items:center;justify-content:center;">
          <span style="color:white;font-size:18px;">⚡</span>
        </div>
        <span style="color:white;font-size:20px;font-weight:bold;">CryptoSphere AI</span>
      </div>
    </div>

    <!-- Alert Card -->
    <div style="background:#161b22;border:1px solid #30363d;border-radius:16px;padding:32px;margin-bottom:24px;">

      <!-- Icon -->
      <div style="text-align:center;margin-bottom:24px;">
        <span style="font-size:48px;">${arrow}</span>
      </div>

      <!-- Title -->
      <h2 style="color:white;text-align:center;margin:0 0 8px;font-size:22px;">
        Price Alert Triggered!
      </h2>
      <p style="color:#94a3b8;text-align:center;margin:0 0 24px;font-size:14px;">
        Hi ${userName}, your alert for ${coinName} has been triggered.
      </p>

      <!-- Price Info -->
      <div style="background:#0d1117;border-radius:12px;padding:20px;margin-bottom:20px;">

        <div style="display:flex;justify-content:space-between;margin-bottom:12px;">
          <span style="color:#94a3b8;font-size:13px;">Coin</span>
          <span style="color:white;font-size:13px;font-weight:bold;">
            ${coinName} (${coinSymbol})
          </span>
        </div>

        <div style="display:flex;justify-content:space-between;margin-bottom:12px;">
          <span style="color:#94a3b8;font-size:13px;">Condition</span>
          <span style="color:${priceColor};font-size:13px;font-weight:bold;">
            Price ${condLabel} target
          </span>
        </div>

        <div style="display:flex;justify-content:space-between;margin-bottom:12px;">
          <span style="color:#94a3b8;font-size:13px;">Your Target</span>
          <span style="color:white;font-size:13px;font-weight:bold;">
            $${targetPrice.toLocaleString()}
          </span>
        </div>

        <div style="border-top:1px solid #30363d;padding-top:12px;display:flex;justify-content:space-between;">
          <span style="color:#94a3b8;font-size:13px;">Current Price</span>
          <span style="color:${priceColor};font-size:18px;font-weight:bold;">
            $${currentPrice.toLocaleString()}
          </span>
        </div>

      </div>

      <!-- CTA Button -->
      <a href="http://localhost:5173/markets"
        style="display:block;background:#3B82F6;color:white;text-align:center;padding:14px;border-radius:12px;text-decoration:none;font-weight:bold;font-size:14px;">
        View Markets →
      </a>

    </div>

    <!-- Footer -->
    <p style="color:#475569;text-align:center;font-size:12px;margin:0;">
      CryptoSphere AI © 2025 — Virtual Trading Simulator<br/>
      This is a simulated trading platform. Not financial advice.
    </p>

  </div>
</body>
</html>
    `
  };

  await transporter.sendMail(mailOptions);
  console.log(`✅ Price alert email sent to ${toEmail}`);
};