import * as React from "react";

interface ExistingMemberCheckInEmailProps {
  fullName: string;
  email: string;
  loginUrl?: string;
}

export const ExistingMemberCheckInEmail = ({
  fullName,
  email,
  loginUrl = "https://ysmenswir-v.com/login",
}: ExistingMemberCheckInEmailProps) => (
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
    <div style={{ backgroundColor: "#07163c", padding: "36px 32px", textAlign: "center" }}>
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
      <h1 style={{ color: "#ffffff", margin: 0, fontSize: "25px", fontWeight: "900", lineHeight: "1.25" }}>
        New Updates on Victory Web!
      </h1>
    </div>

    <div style={{ padding: "36px 32px" }}>
      <p style={{ fontSize: "16px", lineHeight: "1.6", margin: "0 0 16px" }}>
        Dear <strong>{fullName}</strong>,
      </p>
      <p style={{ fontSize: "15px", lineHeight: "1.7", color: "#334155", margin: "0 0 20px" }}>
        Welcome back to <strong>Victory Web</strong>! You&apos;ve been part of the{" "}
        <strong>Y&apos;s Men SWIR Business Directory</strong> community for some time, and we&apos;ve
        recently added exciting new updates — including <strong>profile photo uploads</strong>, more
        verified club members joining across the region, and faster sign-in options.
      </p>
      <p style={{ fontSize: "15px", lineHeight: "1.7", color: "#334155", margin: "0 0 28px" }}>
        Take a minute to log back in with <strong>{email}</strong> (via{" "}
        <strong>Continue with Google</strong> or your <strong>6-digit Email Verification Code</strong>),
        upload your profile photo, and explore the growing directory!
      </p>

      <div style={{ textAlign: "center", marginBottom: "28px" }}>
        <a
          href={loginUrl}
          style={{
            display: "inline-block",
            backgroundColor: "#1d4ed8",
            color: "#ffffff",
            padding: "14px 28px",
            borderRadius: "10px",
            fontSize: "14px",
            fontWeight: "800",
            textDecoration: "none",
          }}
        >
          Log In &amp; Check Out Victory Web →
        </a>
      </div>

      <p style={{ fontSize: "13px", lineHeight: "1.6", color: "#64748b", margin: 0 }}>
        If you have any questions or updates for your club or business listing, simply reply to this email.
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
