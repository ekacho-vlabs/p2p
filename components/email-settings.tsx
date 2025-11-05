"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Bell, Mail, CheckCircle2 } from "lucide-react"

export function EmailSettings() {
  const [email, setEmail] = useState("")
  const [priceThreshold, setPriceThreshold] = useState("50")
  const [savedEmail, setSavedEmail] = useState<string | null>(null)
  const [savedThreshold, setSavedThreshold] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem("binance-notification-email")
    const storedThreshold = localStorage.getItem("binance-price-threshold")
    if (stored) {
      setSavedEmail(stored)
      setEmail(stored)
    }
    if (storedThreshold) {
      setSavedThreshold(storedThreshold)
      setPriceThreshold(storedThreshold)
    }
  }, [])

  const handleSave = () => {
    if (!email || !email.includes("@")) {
      setMessage({ type: "error", text: "Please enter a valid email address" })
      return
    }

    const threshold = Number.parseFloat(priceThreshold)
    if (isNaN(threshold) || threshold <= 0) {
      setMessage({ type: "error", text: "Please enter a valid price threshold" })
      return
    }

    localStorage.setItem("binance-notification-email", email)
    localStorage.setItem("binance-price-threshold", priceThreshold)
    setSavedEmail(email)
    setSavedThreshold(priceThreshold)
    setMessage({
      type: "success",
      text: `Email saved! You'll receive notifications when prices drop below ${priceThreshold} RWF.`,
    })

    setTimeout(() => setMessage(null), 5000)
  }

  const handleTestEmail = async () => {
    if (!savedEmail) {
      setMessage({ type: "error", text: "Please save your email first" })
      return
    }

    setSending(true)
    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: savedEmail,
          subject: "Test Email - Binance P2P Tracker",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #3b82f6;">✅ Test Email Successful!</h2>
              <p>Your email notifications are set up correctly.</p>
              <p>You will receive:</p>
              <ul>
                <li>🚨 Instant alerts when USDT price drops below ${savedThreshold || "50"} RWF</li>
                <li>📊 Daily summary emails at 8:00 AM</li>
              </ul>
            </div>
          `,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to send test email")
      }

      setMessage({ type: "success", text: "Test email sent! Check your inbox." })
    } catch (error) {
      setMessage({ type: "error", text: "Failed to send test email. Make sure RESEND_API_KEY is configured." })
    } finally {
      setSending(false)
      setTimeout(() => setMessage(null), 5000)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Email Notifications
        </CardTitle>
        <CardDescription>Get alerts when prices drop below your threshold and daily summaries</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Your Email Address</Label>
          <div className="flex gap-2">
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1"
            />
            <Button onClick={handleSave} variant={savedEmail ? "outline" : "default"}>
              {savedEmail ? <CheckCircle2 className="mr-2 h-4 w-4" /> : null}
              {savedEmail ? "Update" : "Save"}
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="threshold">Price Alert Threshold (RWF)</Label>
          <Input
            id="threshold"
            type="number"
            placeholder="50"
            value={priceThreshold}
            onChange={(e) => setPriceThreshold(e.target.value)}
            min="0"
            step="0.01"
          />
          <p className="text-sm text-muted-foreground">
            You'll receive an alert when the price drops below this amount
          </p>
        </div>

        {savedEmail && (
          <div className="flex gap-2">
            <Button onClick={handleTestEmail} disabled={sending} variant="secondary" className="flex-1">
              <Mail className="mr-2 h-4 w-4" />
              {sending ? "Sending..." : "Send Test Email"}
            </Button>
          </div>
        )}

        {message && (
          <Alert variant={message.type === "error" ? "destructive" : "default"}>
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        <div className="rounded-lg bg-muted p-4 text-sm">
          <p className="font-semibold mb-2">Notification Schedule:</p>
          <ul className="space-y-1 text-muted-foreground">
            <li>
              🚨 Price alerts: Daily at 6:00 PM (when price {"<"} {savedThreshold || "50"} RWF)
            </li>
            <li>📊 Daily summary: Every day at 8:00 AM</li>
          </ul>
          <p className="text-xs text-muted-foreground mt-3 pt-3 border-t">
            Note: Free tier allows daily checks. Upgrade to Vercel Pro for more frequent price monitoring.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
