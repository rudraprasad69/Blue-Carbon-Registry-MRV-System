"use client"

import { useState } from "react"
import { AlertCircle, CheckCircle } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface PurchaseModalProps {
  credit: any
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PurchaseModal({ credit, open, onOpenChange }: PurchaseModalProps) {
  const [quantity, setQuantity] = useState(1)
  const [isProcessing, setIsProcessing] = useState(false)
  const [transactionHash, setTransactionHash] = useState<string | null>(null)

  const totalPrice = Number((credit.price * quantity).toFixed(2))
  const gasEstimate = (totalPrice * 0.02).toFixed(2)

  const handlePurchase = async () => {
    setIsProcessing(true)
    // Simulate blockchain transaction
    setTimeout(() => {
      const hash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`
      setTransactionHash(hash)
      setIsProcessing(false)
    }, 2000)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-white border-slate-200">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-primary">Purchase Carbon Credits</DialogTitle>
          <DialogDescription>{credit.projectName}</DialogDescription>
        </DialogHeader>

        {!transactionHash ? (
          <div className="space-y-4">
            {/* Project Summary */}
            <div className="p-3 rounded-lg bg-slate-50/90 border border-slate-200/80">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Project</span>
                <span className="text-xs font-mono text-muted-foreground">
                  {credit.ecosystem} • {credit.location}
                </span>
              </div>
              <p className="font-semibold text-sm text-foreground mt-1">{credit.projectName}</p>
            </div>

            {/* Quantity Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="quantity" className="text-sm font-medium">Number of Credits</Label>
                <p className="text-xs font-mono text-muted-foreground">{credit.availableCredits.toLocaleString()} available</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                  −
                </Button>
                <Input
                  id="quantity"
                  type="number"
                  min={1}
                  max={credit.availableCredits}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.min(credit.availableCredits, Math.max(1, Number.parseInt(e.target.value) || 1)))}
                  className="text-center font-mono h-9"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity(Math.min(credit.availableCredits, quantity + 1))}
                >
                  +
                </Button>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="space-y-1.5 p-3.5 rounded-lg bg-slate-50/90 border border-slate-200/80">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Price per credit</span>
                <span className="font-medium font-mono text-foreground">${Number(credit.price).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Quantity</span>
                <span className="font-medium font-mono text-foreground">{quantity}</span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between items-baseline">
                <span className="font-semibold text-sm text-foreground">Subtotal</span>
                <span className="font-bold text-lg font-mono text-primary">${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Est. Gas Fee</span>
                <span className="font-mono">~${gasEstimate}</span>
              </div>
            </div>

            {/* Warning */}
            <Alert className="py-2.5">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">
                This transaction will be recorded on the blockchain. Verify all details before confirming.
              </AlertDescription>
            </Alert>

            {/* Actions */}
            <div className="flex gap-2.5 pt-1">
              <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
                Cancel
              </Button>
              <Button
                onClick={handlePurchase}
                disabled={isProcessing}
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {isProcessing ? "Processing..." : "Confirm Purchase"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </div>

            <div className="text-center">
              <h3 className="font-bold text-lg text-foreground mb-2">Purchase Confirmed!</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {quantity} carbon credits have been added to your portfolio
              </p>
            </div>

            <div className="p-4 rounded-lg bg-muted/50 border border-border space-y-2">
              <p className="text-xs text-muted-foreground">Transaction Hash</p>
              <p className="font-mono text-xs text-foreground break-all">{transactionHash}</p>
            </div>

            <Button
              onClick={() => onOpenChange(false)}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              View Portfolio
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
