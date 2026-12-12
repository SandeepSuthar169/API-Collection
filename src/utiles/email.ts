// src/utiles/email.ts
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST,
  port: Number(process.env.MAILTRAP_PORT ?? 2525),
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS,
  },
});

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );

export const sendVerificationEmail = async (
  to: string,
  username: string,
  rawToken: string,
): Promise<void> => {
  const verifyUrl = `${process.env.APP_URL}/api/v1/social/auth/verify-email?token=${rawToken}`;

  await transporter.sendMail({
    from: '"API Collection" <no-reply@api-collection.dev>',
    to,
    subject: 'Verify your email',
    text: `Hi ${username}, verify your email: ${verifyUrl} (valid for 24 hours)`,
    html: `
      <p>Hi ${escapeHtml(username)},</p>
      <p><a href="${verifyUrl}">Verify my email</a></p>
      <p>This link is valid for 24 hours.</p>`,
  });
};