import nodemailer from "nodemailer";
import { appConfig } from "../config/app_config";

const transporter = nodemailer.createTransport({
  host: appConfig.SMTP_HOST,
  port: 465,
  secure: true, // MUST be true for port 465
  auth: {
    user: appConfig.SMTP_USER, // "resend"
    pass: appConfig.SMTP_PASS, // your copied password
  },
});

export default transporter