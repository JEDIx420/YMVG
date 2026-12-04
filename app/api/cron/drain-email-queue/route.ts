import { NextResponse } from "next/server";
import { drainEmailQueue } from "@/lib/email/resend";

async function handleDrain(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization") || "";

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await drainEmailQueue();
    return NextResponse.json(result);
  } catch (err) {
    console.error("Email queue drain failed:", err);
    return NextResponse.json({ error: "Email queue drain failed." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  return handleDrain(request);
}

export async function GET(request: Request) {
  return handleDrain(request);
}
