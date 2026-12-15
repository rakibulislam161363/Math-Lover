import config from "../../config";
import { transporter } from "../../lib/nodemailer";
import { ContactMessageInput } from "./contact.interface";

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

export async function sendContactMessage({
  name,
  email,
  subject,
  message,
}: ContactMessageInput) {
  const escapedMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");

  await transporter.sendMail({
    from: config.email_sender,
    to: config.contact_email,
    replyTo: email,
    subject: `[Math Lover Contact] ${subject}`,
    text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
    html: `
      <h2>New contact message</h2>
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
      <p><strong>Message:</strong><br>${escapedMessage}</p>
    `,
  });
}
