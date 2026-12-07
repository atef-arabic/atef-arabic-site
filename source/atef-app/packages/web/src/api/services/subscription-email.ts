export function subscriptionEmailReady() {
  return Boolean(process.env.RESEND_API_KEY && process.env.SUBSCRIPTION_EMAIL_FROM && process.env.SUBSCRIPTION_EMAIL_TO);
}

export async function notifySubscription(courseTitle: string, requestId: string) {
  if (!subscriptionEmailReady()) return false;
  try {
    const dashboard = new URL(`/admin/subscriptions/${encodeURIComponent(requestId)}`, process.env.WEBSITE_URL);
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `atef-subscription-${requestId}`,
      },
      body: JSON.stringify({
        from: process.env.SUBSCRIPTION_EMAIL_FROM,
        to: [process.env.SUBSCRIPTION_EMAIL_TO],
        subject: "منصة العاطف — طلب اشتراك جديد",
        text: `فيه طلب اشتراك جديد في «${courseTitle}». افتح الطلب من لوحة التحكم، وما توافقش إلا بعد التأكد من استلام التحويل: ${dashboard}`,
      }),
      signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) console.warn("Subscription email failed", response.status);
    return response.ok;
  } catch {
    console.warn("Subscription email delivery unavailable");
    return false;
  }
}
