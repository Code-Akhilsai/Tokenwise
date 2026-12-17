import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendReportEmail = async (email: string, shareId: string) => {
  const reportUrl = `${process.env.FRONTEND_URL}/report/${shareId}`;

  return await resend.emails.send({
    from: "TokenWise <onboarding@resend.dev>",
    to: email,
    subject: "Your TokenWise LLM Cost Report",
    html: `
      <h2>Your TokenWise report is ready!</h2>
      <p>Thank you for using TokenWise.</p>
      <p>View your report using the link below:</p>
      <a href="${reportUrl}">View My Report</a>
    `,
  });
};
