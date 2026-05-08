// src/app/api/payhere/test/route.js
import { NextResponse } from "next/server";

export async function GET() {
  const config = {
    PAYHERE_MERCHANT_ID: process.env.PAYHERE_MERCHANT_ID ? "✓ Set" : "✗ Missing",
    PAYHERE_APP_SECRET: process.env.PAYHERE_APP_SECRET ? "✓ Set" : "✗ Missing",
    PAYHERE_RETURN_URL: process.env.PAYHERE_RETURN_URL || "✗ Missing",
    PAYHERE_CANCEL_URL: process.env.PAYHERE_CANCEL_URL || "✗ Missing",
    PAYHERE_NOTIFY_URL: process.env.PAYHERE_NOTIFY_URL || "✗ Missing",
    PAYHERE_SANDBOX: process.env.PAYHERE_SANDBOX || "✗ Missing",
  };

  return NextResponse.json({
    message: "PayHere Configuration Check",
    config,
    allSet: Object.values(config).every(v => v !== "✗ Missing")
  });
}