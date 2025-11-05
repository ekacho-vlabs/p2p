import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

interface BinanceOffer {
  adv: {
    price: string
    surplusAmount: string
    minSingleTransAmount: string
    dynamicMaxSingleTransAmount: string
  }
  advertiser: {
    nickName: string
  }
}

interface BinanceResponse {
  data: BinanceOffer[]
}

export async function GET() {
  try {
    const url = "https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search"

    const payload = {
      asset: "USDT",
      fiat: "RWF",
      merchantCheck: false,
      page: 1,
      rows: 20,
      tradeType: "BUY",
      transAmount: "",
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    })

    if (!response.ok) {
      throw new Error("Failed to fetch from Binance API")
    }

    const data: BinanceResponse = await response.json()

    if (!data.data || data.data.length === 0) {
      return NextResponse.json({ offers: [], message: "No data found from Binance" })
    }

    // Filter sellers with ≥ 500 USDT available
    const filtered = data.data.filter((offer) => Number.parseFloat(offer.adv.surplusAmount) >= 500)

    // Sort by cheapest price (ascending)
    const sorted = filtered.sort((a, b) => Number.parseFloat(a.adv.price) - Number.parseFloat(b.adv.price))

    // Take top 5
    const topSellers = sorted.slice(0, 5)

    return NextResponse.json({ offers: topSellers })
  } catch (error) {
    console.error("Error fetching Binance P2P data:", error)
    return NextResponse.json({ error: "Failed to fetch data from Binance" }, { status: 500 })
  }
}
