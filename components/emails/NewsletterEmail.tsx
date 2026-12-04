import * as React from "react";

export interface NewsletterBusinessHighlight {
  id: string;
  brand_name: string;
  category?: string | null;
  city?: string | null;
  tagline?: string | null;
}

interface NewsletterEmailProps {
  recipientName: string;
  businesses: NewsletterBusinessHighlight[];
  totalBusinesses: number;
  unsubscribeUrl: string;
  directoryUrl?: string;
}

export const NewsletterEmail = ({
  recipientName,
  businesses,
  totalBusinesses,
  unsubscribeUrl,
  directoryUrl = "https://ysmenswir-v.com/directory",
}: NewsletterEmailProps) => (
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
    <div style={{ backgroundColor: "#07163c", padding: "32px", textAlign: "center" }}>
      <p
        style={{
          color: "#f87171",
          margin: "0 0 8px",
          fontSize: "11px",
          fontWeight: "800",
          textTransform: "uppercase",
          letterSpacing: "0.2em",
        }}
      >
        Y&apos;s Men International · South West India Region
      </p>
      <h1 style={{ color: "#ffffff", margin: 0, fontSize: "24px", fontWeight: "900" }}>
        Victory Web Directory Digest
      </h1>
    </div>

    <div style={{ padding: "32px" }}>
      <p style={{ fontSize: "15px", lineHeight: "1.6", margin: "0 0 16px" }}>
        Hello <strong>{recipientName}</strong>,
      </p>
      <p style={{ fontSize: "14px", lineHeight: "1.7", color: "#334155", margin: "0 0 24px" }}>
        Here is your latest update from the <strong>Y&apos;s Men SWIR Business Directory</strong> —
        now connecting <strong>{totalBusinesses}</strong> member-owned enterprises across our region.
      </p>

      {businesses.length > 0 && (
        <div style={{ marginBottom: "28px" }}>
          <h2
            style={{
              fontSize: "12px",
              color: "#64748b",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              margin: "0 0 12px",
            }}
          >
            Featured Member Enterprises
          </h2>
          {businesses.map((biz) => (
            <div
              key={biz.id}
              style={{
                backgroundColor: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: "10px",
                padding: "14px 18px",
                marginBottom: "10px",
              }}
            >
              <a
                href={`https://ysmenswir-v.com/directory/${biz.id}`}
                style={{
                  color: "#0f172a",
                  fontSize: "15px",
                  fontWeight: "800",
                  textDecoration: "none",
                }}
              >
                {biz.brand_name}
              </a>
              <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#64748b" }}>
                {[biz.category, biz.city].filter(Boolean).join(" · ")}
              </p>
              {biz.tagline && (
                <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#334155" }}>
                  {biz.tagline}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <div style={{ textAlign: "center", marginBottom: "24px" }}>
        <a
          href={directoryUrl}
          style={{
            display: "inline-block",
            backgroundColor: "#1d4ed8",
            color: "#ffffff",
            padding: "12px 26px",
            borderRadius: "10px",
            fontSize: "14px",
            fontWeight: "800",
            textDecoration: "none",
          }}
        >
          Explore Full Directory →
        </a>
      </div>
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
      <p style={{ margin: "0 0 8px" }}>
        © {new Date().getFullYear()} Y&apos;s Men International — SWIR Victory Web.
      </p>
      <a href={unsubscribeUrl} style={{ color: "#64748b", textDecoration: "underline" }}>
        Unsubscribe from future digests
      </a>
    </div>
  </div>
);
