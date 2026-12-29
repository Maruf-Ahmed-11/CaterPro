/**
 * Optional transactional email helper using Resend HTTP API.
 * Gracefully no-ops when RESEND_API_KEY is not configured so local/dev flows never fail.
 */
export async function sendTransactionalEmail(input: {
  to: string;
  subject: string;
  text: string;
}): Promise<{ sent: boolean; skipped?: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "CaterPro <notifications@caterpro.app>";
  if (!apiKey || !input.to) {
    return { sent: false, skipped: true };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        text: input.text,
      }),
    });
    return { sent: res.ok };
  } catch (err) {
    console.error("sendTransactionalEmail error:", err);
    return { sent: false };
  }
}
