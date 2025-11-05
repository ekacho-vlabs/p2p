import { BinanceTable } from "@/components/binance-table"
import { EmailSettings } from "@/components/email-settings"

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-4xl font-bold tracking-tight text-foreground">💰 Binance P2P USDT Tracker</h1>
          <p className="text-muted-foreground">Top 5 competitive USDT sellers with ≥500 USDT available (RWF)</p>
        </div>

        <div className="mb-6">
          <EmailSettings />
        </div>

        <BinanceTable />
      </div>
    </main>
  )
}
