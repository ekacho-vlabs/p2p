"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Offer {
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

interface ApiResponse {
  offers: Offer[]
  message?: string
  error?: string
}

export function BinanceTable() {
  const [data, setData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const fetchData = async () => {
    try {
      setError(null)
      const response = await fetch("/api/binance-p2p")
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to fetch data")
      }

      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchData()

    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchData, 10000)
    return () => clearInterval(interval)
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    fetchData()
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!data?.offers || data.offers.length === 0) {
    return (
      <Alert>
        <AlertDescription>{data?.message || "No sellers found with ≥500 USDT available."}</AlertDescription>
      </Alert>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl">Top USDT Sellers</CardTitle>
            <CardDescription>Auto-refreshes every 10 seconds • Showing {data.offers.length} offers</CardDescription>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={handleRefresh}
            disabled={refreshing}
            className="shrink-0 bg-transparent"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="p-3 text-left text-sm font-semibold text-muted-foreground">#</th>
                <th className="p-3 text-left text-sm font-semibold text-muted-foreground">Advertiser</th>
                <th className="p-3 text-right text-sm font-semibold text-muted-foreground">Price (RWF)</th>
                <th className="p-3 text-right text-sm font-semibold text-muted-foreground">Available (USDT)</th>
                <th className="p-3 text-right text-sm font-semibold text-muted-foreground">Min Limit (RWF)</th>
                <th className="p-3 text-right text-sm font-semibold text-muted-foreground">Max Limit (RWF)</th>
              </tr>
            </thead>
            <tbody>
              {data.offers.map((offer, index) => (
                <tr key={index} className="border-b border-border transition-colors hover:bg-muted/50">
                  <td className="p-3 text-sm font-medium">{index + 1}</td>
                  <td className="p-3 text-sm font-medium">{offer.advertiser.nickName}</td>
                  <td className="p-3 text-right text-sm font-semibold text-primary">
                    {Number.parseFloat(offer.adv.price).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="p-3 text-right text-sm">
                    {Number.parseFloat(offer.adv.surplusAmount).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="p-3 text-right text-sm text-muted-foreground">
                    {Number.parseFloat(offer.adv.minSingleTransAmount).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="p-3 text-right text-sm text-muted-foreground">
                    {Number.parseFloat(offer.adv.dynamicMaxSingleTransAmount).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
