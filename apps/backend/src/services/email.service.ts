import { Resend } from "resend";
import config from "../config/index.js";
import { AppError } from "../errors/AppError.js";

type EmailContent = { text: string; html?: string } | { html: string; text?: string };

export type SendEmailInput = {
  to: string | string[];
  subject: string;
} & EmailContent;

export type EmailAcceptance = {
  status: "accepted";
  id: string;
};

const resend = new Resend(config.resend_api_key);

export async function sendEmail(input: SendEmailInput): Promise<EmailAcceptance> {
  try {
    const { data, error } = await resend.emails.send({
      ...input,
      from: config.email_from,
    });

    if (error || !data || typeof data.id !== "string" || data.id.trim() === "") {
      throw new AppError(503, "Email could not be accepted by the email provider.");
    }

    return { status: "accepted", id: data.id };
  } catch {
    // Provider errors can contain addresses, tokens, request bodies or credentials.
    throw new AppError(503, "Email could not be accepted by the email provider.");
  }
}
