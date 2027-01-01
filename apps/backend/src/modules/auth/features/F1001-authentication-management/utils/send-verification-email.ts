import config from "../../../../../config/index.js";
import { AppError } from "../../../../../errors/AppError.js";
import { sendEmail, type EmailAcceptance } from "../../../../../services/email.service.js";
import { escapeHtml } from "../../../../../utils/escapeHtml.js";

export async function sendVerificationEmail(email: string, token: string): Promise<EmailAcceptance> {
  const verificationUrl = new URL("/verify-email", config.frontend_url);
  verificationUrl.searchParams.set("token", token);
  const url = verificationUrl.toString();

  try {
    return await sendEmail({
      to: email,
      subject: "Verify your email address",
      text: `Verify your email address by opening this link:\n\n${url}\n\nThis verification link is valid for 30 minutes. If you did not request it, you can ignore this email.`,
      html: `<p>Verify your email address using the link below:</p><p><a href="${escapeHtml(url)}">Verify email address</a></p><p>This verification link is valid for 30 minutes.</p><p>If you did not request it, you can ignore this email.</p>`,
    });
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 503) {
      throw new AppError(503, "Unable to send verification email. Please request another one.");
    }

    throw error;
  }
}
