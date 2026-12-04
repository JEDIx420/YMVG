import * as React from "react";

interface WelcomeApprovedEmailProps {
  fullName: string;
  email: string;
  clubName?: string | null;
  loginUrl?: string;
}

export const WelcomeApprovedEmail = ({
  fullName,
  email,
  clubName,
  loginUrl = "https://ysmenswir-v.com/login",
}: WelcomeApprovedEmailProps) => (
  <div
    style={{
      fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
      color: "#0f172a",
      maxWidth: "600px",
      margin: "0 auto",
      border: "1px solid #e2e8f0",
      borderRadius: "16px",
      overflow: "hidden",
      backgroundColor: "#ffffff",
    }}
  >
    <div
      style={{
        backgroundColor: "#07163c",
        padding: "36px 32px",
        textAlign: "center",
      }}
    >
      <p
        style={{
          color: "#f87171",
          margin: "0 0 8px",
          fontSize: "12px",
          fontWeight: "800",
          textTransform: "uppercase",
          letterSpacing: "0.18em",
        }}
      >
        Y&apos;s Men International · SWIR
      </p>
      <h1
        style={{
          color: "#ffffff",
          margin: 0,
          fontSize: "26px",
          fontWeight: "900",
          lineHeight: "1.25",
        }}
      >
        Welcome to Victory Web!
      </h1>
    </div>

    <div style={{ padding: "36px 32px" }}>
      <p style={{ fontSize: "16px", lineHeight: "1.6", margin: "0 0 16px" }}>
        Dear <strong>{fullName}</strong>,
      </p>
      <p style={{ fontSize: "15px", lineHeight: "1.7", color: "#334155", margin: "0 0 24px" }}>
        Congratulations! Your registration request
        {clubName ? ` for ${clubName}` : ""} has been <strong>approved</strong>. You now have full
        member access to the <strong>Victory Web Business Directory &amp; Regional Hub</strong>.
      </p>

      <div
        style={{
          backgroundColor: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: "12px",
          padding: "20px 24px",
          marginBottom: "28px",
        }}
      >
        <h2
          style={{
            fontSize: "12px",
            color: "#64748b",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            margin: "0 0 12px",
          }}
        >
          How to Log In
        </h2>
        <p style={{ fontSize: "14px", lineHeight: "1.6", color: "#1e293b", margin: "0 0 10px" }}>
          1. Visit the member portal:{" "}
          <a href={loginUrl} style={{ color: "#1d4ed8", fontWeight: "700" }}>
            {loginUrl}
          </a>
        </p>
        <p style={{ fontSize: "14px", lineHeight: "1.6", color: "#1e293b", margin: "0 0 10px" }}>
          2. Sign in using <strong>{email}</strong> via either:
        </p>
        <ul style={{ margin: "0", paddingLeft: "20px", fontSize: "14px", color: "#334155", lineHeight: "1.7" }}>
          <li>
            <strong>Continue with Google</strong> (if this is your Google account), or
          </li>
          <li>
            <strong>Email Verification Code</strong> (enter your email and type the 6-digit code sent to your inbox).
          </li>
        </ul>
      </div>

      <div style={{ textAlign: "center", marginBottom: "28px" }}>
        <a
          href={loginUrl}
          style={{
            display: "inline-block",
            backgroundColor: "#dc2626",
            color: "#ffffff",
            padding: "14px 28px",
            borderRadius: "10px",
            fontSize: "14px",
            fontWeight: "800",
            textDecoration: "none",
          }}
        >
          Log In to Victory Web →
        </a>
      </div>

      <p style={{ fontSize: "13px", lineHeight: "1.6", color: "#64748b", margin: 0 }}>
        Once signed in, you can upload your profile photo, explore fellow Y&apos;s Men businesses, and list your own enterprise in the directory. If you need any help, simply reply to this email.
      </p>
    </div>

    <div
      style={{
        backgroundColor: "#f1f5f9",
        padding: "20px 24px",
        textAlign: "center",
        fontSize: "12px",
        color: "#64748b",
      }}
    >
      © {new Date().getFullYear()} Y&apos;s Men International — South West India Region (SWIR).
    </div>
  </div>
);
