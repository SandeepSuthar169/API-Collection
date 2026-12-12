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
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );

export const sendVerificationEmail = async (
  to: string,
  username: string,
  rawToken: string,
): Promise<void> => {
  const verifyUrl = `${process.env.ORIGIN}/api/v1/social/auth/verify-email?token=${rawToken}`;

  await transporter.sendMail({
    from: '"API Collection" <no-reply@api-collection.dev>',
    to,
    subject: 'Verify your email',
    text: `Hi ${username}, verify your email: ${verifyUrl} (valid for 24 hours)`,
    html: `
    <div style="
      font-family: Arial, Helvetica, sans-serif;
      max-width: 480px;
      margin: 0 auto;
      padding: 24px;
      color: #333333;
      line-height: 1.6;
      background-color: #ffffff;
    ">
      <p style="font-size: 15px;">
        Hi ${escapeHtml(username)},
      </p>

      <p style="margin: 24px 0;">
        <a href="${verifyUrl}" style="
          display: inline-block;
          padding: 12px 24px;
          background-color: #2563eb;
          color: #ffffff;
          text-decoration: none;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 600;
        ">
          Verify my email
        </a>
      </p>

      <p style="
        font-size: 13px;
        color: #777777;
      ">
        This link is valid for 24 hours.
      </p>

      <p style="
        font-size: 12px;
        color: #999999;
        margin-top: 24px;
      ">
        If you didn't request this verification, you can ignore this email.
      </p>
    </div>
`,
  });
};
