import nodeMailer from "nodemailer";
import { emailConfig } from "../../config/email.config.js";

export const transporter = nodeMailer.createTransport(emailConfig);