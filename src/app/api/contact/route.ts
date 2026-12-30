import { NextResponse } from "next/server";
import { contactFormSchema } from "@/lib/validation";

/**
 * Server-side Contact Form endpoint.
 * - Validates input strictly with Zod.
 * - Optionally forwards notifications via Resend when RESEND_API_KEY and
 *   CONTACT_RECIPIENT_EMAIL are configured as server-only env vars.
 * - Never exposes secrets or private credentials to the client.
 */
export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = contactFormSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, subject, body } = parsed.data;
    const resendKey = process.env.RESEND_API_KEY;
    const recipient = process.env.CONTACT_RECIPIENT_EMAIL;
    const fromEmail = process.env.CONTACT_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>";

    let emailSent = false;

    if (resendKey && recipient) {
      const emailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipient],
          reply_to: email,
          subject: `[Portfolio] ${subject}`,
          text: `From: ${name} <${email}>\nSubject: ${subject}\n\n${body}`,
        }),
      });

      if (!emailResponse.ok) {
        console.error("Resend forwarding error:", await emailResponse.text());
      } else {
        emailSent = true;
      }
    }

    return NextResponse.json({
      ok: true,
      emailSent,
      message: "Message validated and processed.",
    });
  } catch (err) {
    console.error("Contact API error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to process your message right now." },
      { status: 500 }
    );
  }
}
