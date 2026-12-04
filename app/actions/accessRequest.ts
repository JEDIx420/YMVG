"use server";

import { sendOrQueueEmail, getEmailSenderConfig } from "@/lib/email/resend";

export async function sendAccessRequest(formData: FormData): Promise<{ success: boolean; error?: string }> {
  try {
    const { replyTo, adminEmail } = getEmailSenderConfig();
    
    const name = formData.get("name") as string;
    const phone = formData.get("phone") as string;
    const location = formData.get("location") as string;
    const email = formData.get("email") as string;
    
    if (!name || !phone || !location || !email) {
      return { success: false, error: "Please provide all required fields." };
    }

    const emailRes = await sendOrQueueEmail({
      to: adminEmail,
      replyTo: email || replyTo,
      subject: "New Y's Men Enrollment Application",
      html: `
        <h2>New Y's Men Application</h2>
        <p>A person has requested access to become a Y's Men member. Please review their details and contact them if interested.</p>
        <ul>
          <li><strong>Name:</strong> ${name}</li>
          <li><strong>Email:</strong> ${email}</li>
          <li><strong>Phone:</strong> ${phone}</li>
          <li><strong>Location/Address:</strong> ${location}</li>
        </ul>
      `,
      emailType: "access_request",
    });

    if (!emailRes.success) {
      console.error("Resend Error:", emailRes.error);
      return { success: false, error: "Failed to send the request via email service." };
    }

    return { success: true };
  } catch (err) {
    console.error("sendAccessRequest Error:", err);
    return { success: false, error: "An unexpected error occurred while processing the request." };
  }
}
