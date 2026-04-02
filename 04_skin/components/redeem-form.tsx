"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Loader2, QrCode, ShieldCheck, ShieldX } from "lucide-react";

import {
  finalizeRedemption,
  rejectRedemption,
  submitRedeemCode,
  type RedeemState,
} from "@/app/redeem/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function RedeemForm() {
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [finalSuccess, setFinalSuccess] = useState(false);

  const [state, formAction, isPending] = useActionState<RedeemState, FormData>(submitRedeemCode, {});

  const handleFinalize = async (intentId: string) => {
    setIsFinalizing(true);

    const result = await finalizeRedemption(intentId);

    if (result.success) {
      setFinalSuccess(true);
    } else {
      alert(result.error);
    }

    setIsFinalizing(false);
  };

  const handleReject = async (intentId: string) => {
    if (!confirm("Reject this handover and mark the payment as invalid?")) {
      return;
    }

    setIsRejecting(true);
    const result = await rejectRedemption(intentId);

    if (result.success) {
      window.location.reload();
    } else {
      alert(result.error);
      setIsRejecting(false);
    }
  };

  if (finalSuccess) {
    return (
      <div className="rounded-[28px] border border-emerald-200 bg-emerald-50 p-8 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-sm">
          <CheckCircle2 className="h-12 w-12 text-emerald-600" />
        </div>
        <h3 className="mt-5 text-3xl font-black tracking-tight text-slate-900">Item handed over</h3>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          Funds can now be settled normally. This voucher is marked as redeemed.
        </p>
        <Button variant="outline" size="lg" className="mt-6 w-full sm:w-auto" onClick={() => window.location.reload()}>
          Verify another code
        </Button>
      </div>
    );
  }

  if (state?.success && state.intentId) {
    return (
      <div className="space-y-5">
        <div className="rounded-[28px] border border-emerald-200 bg-emerald-50 p-5">
          <div className="flex items-start gap-3">
            <div className="rounded-2xl bg-white p-3 shadow-sm">
              <ShieldCheck className="h-6 w-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">Safety Check</p>
              <h3 className="mt-2 text-2xl font-black tracking-tight text-emerald-700">Valid Code Match!</h3>
              <p className="mt-2 text-sm leading-6 text-slate-700">
                Verify the item and TID below before you hand anything over to the customer.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.1fr,0.9fr]">
          <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-soft">
            <div className="relative aspect-[4/3] bg-surface">
              {state.imageUrl ? (
                <Image src={state.imageUrl} alt={state.itemTitle || "Item"} fill className="object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(160deg,rgba(249,115,22,0.18),rgba(255,255,255,1))]">
                  <div className="rounded-[28px] bg-white p-5 shadow-soft">
                    <QrCode className="h-10 w-10 text-brand-orange" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-6">
              <p className="text-sm text-slate-500">Item to hand over</p>
              <h4 className="mt-1 text-2xl font-black tracking-tight text-slate-900">{state.itemTitle}</h4>
              <p className="mt-2 text-lg font-bold text-slate-600">{state.price}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-[28px] border border-slate-200 bg-surface p-5">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Submitted TID</p>
              <p className="mt-3 break-all font-mono text-2xl font-black tracking-[0.16em] text-slate-900">
                {state.transactionId}
              </p>
            </div>

            <Button
              variant="success"
              size="lg"
              className="w-full text-base"
              disabled={isFinalizing}
              onClick={() => handleFinalize(state.intentId!)}
            >
              {isFinalizing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Settling funds...
                </>
              ) : (
                "Hand Over Item & Settle Funds"
              )}
            </Button>

            <Button
              variant="danger-outline"
              size="lg"
              className="w-full text-base"
              disabled={isRejecting}
              onClick={() => handleReject(state.intentId!)}
            >
              {isRejecting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Rejecting...
                </>
              ) : (
                <>
                  <ShieldX className="mr-2 h-5 w-5" />
                  Reject - Fraud / Invalid TID
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1fr,160px]">
        <div className="relative">
          <QrCode className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-slate-400" />
          <Input
            name="code"
            type="text"
            required
            maxLength={6}
            placeholder="Enter 6-Character Customer Code"
            className="h-14 pl-12 font-mono text-base uppercase tracking-[0.18em]"
            autoComplete="off"
            autoFocus
          />
        </div>

        <Button type="submit" variant="brand" size="lg" className="w-full" disabled={isPending}>
          {isPending ? "Checking..." : "Verify"}
        </Button>
      </div>

      {state?.error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {state.error}
        </div>
      )}
    </form>
  );
}
