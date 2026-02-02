import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Users, AlertTriangle, Plus, Loader2, CreditCard } from "lucide-react";
import { SeatStatus, SEAT_CONFIG } from "@/hooks/useTeamSeats";

interface SeatLimitBannerProps {
  seatStatus: SeatStatus;
  isEligibleTier: boolean;
  loading: boolean;
  onPurchaseSeats: (quantity: number) => Promise<string | null>;
}

export function SeatLimitBanner({
  seatStatus,
  isEligibleTier,
  loading,
  onPurchaseSeats,
}: SeatLimitBannerProps) {
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [seatQuantity, setSeatQuantity] = useState(1);

  const { currentSeats, includedSeats, isAtLimit } = seatStatus;
  const seatsRemaining = Math.max(0, includedSeats - currentSeats);
  const costPreview = seatQuantity * SEAT_CONFIG.pricePerSeat;

  if (!isEligibleTier) {
    return null;
  }

  const handlePurchase = async () => {
    await onPurchaseSeats(seatQuantity);
  };

  return (
    <>
      <Card className={`mb-6 ${isAtLimit ? "border-traffic-yellow bg-traffic-yellow/5" : "border-primary/20 bg-primary/5"}`}>
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                isAtLimit ? "bg-traffic-yellow/20" : "bg-primary/20"
              }`}>
                {isAtLimit ? (
                  <AlertTriangle className="h-5 w-5 text-traffic-yellow" />
                ) : (
                  <Users className="h-5 w-5 text-primary" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-foreground">Team Seats</h3>
                  <Badge variant={isAtLimit ? "outline" : "secondary"} className={
                    isAtLimit ? "border-traffic-yellow text-traffic-yellow" : ""
                  }>
                    {currentSeats}/{includedSeats} used
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {isAtLimit ? (
                    <>You've reached your included seats. Add more for <strong>${SEAT_CONFIG.pricePerSeat}/seat/month</strong>.</>
                  ) : (
                    <>{seatsRemaining} seat{seatsRemaining !== 1 ? "s" : ""} remaining in your plan</>
                  )}
                </p>
              </div>
            </div>

            {isAtLimit && (
              <Button onClick={() => setShowPurchaseDialog(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Seats
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={showPurchaseDialog} onOpenChange={setShowPurchaseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Purchase Additional Seats
            </DialogTitle>
            <DialogDescription>
              Add team members beyond your included {includedSeats} seats at ${SEAT_CONFIG.pricePerSeat}/seat/month.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="seat-quantity">Number of additional seats</Label>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setSeatQuantity(Math.max(1, seatQuantity - 1))}
                  disabled={seatQuantity <= 1}
                >
                  -
                </Button>
                <Input
                  id="seat-quantity"
                  type="number"
                  min={1}
                  max={100}
                  value={seatQuantity}
                  onChange={(e) => setSeatQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-20 text-center"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setSeatQuantity(seatQuantity + 1)}
                >
                  +
                </Button>
              </div>
            </div>

            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Price per seat</span>
                <span className="text-foreground">${SEAT_CONFIG.pricePerSeat}/month</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Seats to add</span>
                <span className="text-foreground">{seatQuantity}</span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between font-semibold">
                <span className="text-foreground">Monthly total</span>
                <span className="text-primary">${costPreview}/month</span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPurchaseDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handlePurchase} disabled={loading} className="gap-2">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  Purchase {seatQuantity} Seat{seatQuantity > 1 ? "s" : ""}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
