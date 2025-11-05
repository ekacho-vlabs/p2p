import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

// This route will be called by Vercel Cron Jobs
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

    // Get the lowest price
    const lowestPrice = Number.parseFloat(data.offers[0].adv.price)

    const url = new URL(request.url)
    const email = url.searchParams.get("email")
    const thresholdParam = url.searchParams.get("threshold")
    const threshold = thresholdParam ? Number.parseFloat(thresholdParam) : 50

    if (lowestPrice < threshold && email) {
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #f59e0b;">🚨 Price Alert: USDT Below ${threshold} RWF!</h2>
          <p>The lowest USDT price has dropped below your threshold of ${threshold} RWF.</p>
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Current Lowest Price</h3>
            <p style="font-size: 32px; font-weight: bold; color: #10b981; margin: 10px 0;">
              ${lowestPrice.toFixed(2)} RWF
            </p>
            <p style="color: #6b7280;">Advertiser: ${data.offers[0].advertiser.nickName}</p>
            <p style="color: #6b7280;">Available: ${Number.parseFloat(data.offers[0].adv.surplusAmount).toFixed(2)} USDT</p>
          </div>
          <p>Visit your dashboard to see all available offers.</p>
        </div>
      `

      await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/send-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          subject: `🚨 USDT Price Alert: Below ${threshold} RWF!`,
          html: emailHtml,
        }),
      })
    }

    return NextResponse.json({ success: true, lowestPrice, threshold, alertSent: lowestPrice < threshold })
  } catch (error) {
    console.error("Error in price check cron:", error)
    return NextResponse.json({ error: "Failed to check prices" }, { status: 500 })
  }
}
