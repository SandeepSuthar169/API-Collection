import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendVerificationEmail = async (
  to: string,
  username: string,
  token: string,
) => {
  const url = `${process.env.ORIGIN}/verify-email?token=${token}`;

  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: [to],
    subject: 'Verify your email',
    html: `
      <p>Hi ${username},</p>
      <p>Click the link below to verify your email. It expires in 24 hours.</p>
      <p><a href="${url}">Verify email</a></p>
    `,
  });

  if (error) throw new Error(`Resend error: ${error.message}`);
};