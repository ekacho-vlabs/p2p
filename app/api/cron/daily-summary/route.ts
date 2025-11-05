import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

// This route will be called by Vercel Cron Jobs daily
export async function GET(request: Request) {
  try {
    // Verify cron secret to prevent unauthorized access
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch current prices
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/binance-p2p`)
    const data = await response.json()

    if (!data.offers || data.offers.length === 0) {
      return NextResponse.json({ message: "No offers available" })
    }

    // Get email from query params (in production, fetch from database)
    const url = new URL(request.url)
    const email = url.searchParams.get("email")

    if (!email) {
      return NextResponse.json({ error: "No email provided" }, { status: 400 })
    }

    // Build email HTML with all offers
    const offersHtml = data.offers
      .map(
        (offer: any, index: number) => `
      <tr style="border-bottom: 1px solid #e5e7eb;">
        <td style="padding: 12px; text-align: center;">${index + 1}</td>
        <td style="padding: 12px;">${offer.advertiser.nickName}</td>
        <td style="padding: 12px; text-align: right; font-weight: bold; color: #10b981;">
          ${Number.parseFloat(offer.adv.price).toFixed(2)} RWF
        </td>
        <td style="padding: 12px; text-align: right;">
          ${Number.parseFloat(offer.adv.surplusAmount).toFixed(2)} USDT
        </td>
      </tr>
    `,
      )
      .join("")

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #3b82f6;">📊 Daily USDT Price Summary</h2>
        <p>Here's your daily update on the top USDT sellers with ≥500 USDT available.</p>
        
        <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Lowest Price Today</h3>
          <p style="font-size: 32px; font-weight: bold; color: #10b981; margin: 10px 0;">
            ${Number.parseFloat(data.offers[0].adv.price).toFixed(2)} RWF
          </p>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <thead>
            <tr style="background: #f3f4f6; border-bottom: 2px solid #d1d5db;">
              <th style="padding: 12px; text-align: center;">#</th>
              <th style="padding: 12px; text-align: left;">Advertiser</th>
              <th style="padding: 12px; text-align: right;">Price (RWF)</th>
              <th style="padding: 12px; text-align: right;">Available (USDT)</th>
            </tr>
          </thead>
          <tbody>
            ${offersHtml}
          </tbody>
        </table>

        <p style="color: #6b7280; font-size: 14px;">
          This is your automated daily summary. Visit your dashboard for real-time updates.
        </p>
      </div>
    `

    await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/send-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        subject: "📊 Daily USDT Price Summary",
        html: emailHtml,
      }),
    })

    return NextResponse.json({ success: true, offerCount: data.offers.length })
  } catch (error) {
    console.error("Error in daily summary cron:", error)
    return NextResponse.json({ error: "Failed to send daily summary" }, { status: 500 })
  }
}
