// src/app/api/test-ngrok/route.js
import { NextResponse } from "next/server";

export async function GET(req) {
  // Get the host from the request headers
  const host = req.headers.get("host");
  const protocol = req.headers.get("x-forwarded-proto") || "http";
  const fullUrl = `${protocol}://${host}`;
  
  return NextResponse.json({
    message: "ngrok tunnel is working!",
    host,
    protocol,
    fullUrl,
    timestamp: new Date().toISOString(),
    notifyUrl: `${fullUrl}/api/payhere/notify`
  });
}