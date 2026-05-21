import { envConfig } from "../../config/env.config.js";
import { transporter } from "../Clients/index.js";
import { EventEmitter } from "node:events";

const fromEmail = envConfig.emails.user;

export const sendEmail = async ({ to, subject, html, attachments }) => {
  try {
    const info = await transporter.sendMail({
      from: `"SarahApp" <${fromEmail}>`,
      to,
      subject,
      //   text: `Your verification code is: ${code}. Visit ${verifyLink} to verify. It will expire in ${process.env.OTP_EXPIRES_MINUTES || "10"} minutes.`,
      html,
      attachments: attachments || [],
    });
    console.log("✅ Email sent successfully:", info.messageId);
    return info;
  } catch (error) {
    console.error("❌ Email Service Error:", error);
    return null;
  }
};

export const emailEvents = new EventEmitter();
emailEvents.on("sendEmail", ({ to, subject, html }) =>
  sendEmail({ to, subject, html }),
);
