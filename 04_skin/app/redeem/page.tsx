"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";

import { verifyShopPin } from "@/app/redeem/actions";
import { SenderShell } from "@/components/sender-shell";
import { ShopDashboard } from "@/components/shop-dashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function RedeemPage() {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [shopId, setShopId] = useState("");
  const [shopName, setShopName] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const handlePinSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsVerifying(true);
    setError("");

    const result = await verifyShopPin(pin);

    if (result) {
      setShopId(result.id);
      setShopName(result.name);
      setIsAuthorized(true);
    } else {
      setError("Invalid Shop PIN");
      setPin("");
    }

    setIsVerifying(false);
  };

  return (
    <SenderShell
      eyebrow="Merchant Flow"
      title={isAuthorized ? "Merchant dashboard" : "Shop owner POS access"}
      description={
        isAuthorized
          ? "Verify claim codes, review pending gifts, and complete handovers with a proper safety check."
          : "Enter the shop PIN to open the merchant terminal and manage live gift redemptions."
      }
    >
      {!isAuthorized ? (
        <div className="mx-auto max-w-md">
          <Card className="border-slate-200">
            <CardContent className="space-y-6 p-6 sm:p-7">
              <div className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[24px] bg-indigo-50">
                  <ShieldCheck className="h-8 w-8 text-analytics-indigo" />
                </div>
                <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900">Unlock POS</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Serious business mode. Only authenticated shops can verify codes and release items.
                </p>
              </div>

              <form onSubmit={handlePinSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="pin" className="text-sm font-semibold text-slate-900">
                    Shop PIN
                  </label>
                  <Input
                    id="pin"
                    type="password"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={4}
                    placeholder="••••"
                    value={pin}
                    onChange={(event) => setPin(event.target.value)}
                    className="h-14 text-center text-2xl tracking-[0.35em]"
                    autoFocus
                  />
                  {error && <p className="text-sm font-medium text-rose-600">{error}</p>}
                </div>

                <Button type="submit" variant="brand" size="lg" className="w-full" disabled={isVerifying}>
                  {isVerifying ? "Verifying..." : "Unlock Portal"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      ) : (
        <ShopDashboard shopId={shopId} shopName={shopName} />
      )}
    </SenderShell>
  );
}
