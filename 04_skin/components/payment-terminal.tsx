"use client";

import { useState } from "react";
import { ArrowRight, Landmark, Loader2, ReceiptText, ShieldCheck } from "lucide-react";

import { submitPaymentWithTID } from "@/app/pay/[intentId]/actions";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface PaymentTerminalProps {
  intentId: string;
  details: {
    itemTitle: string;
    shopName: string;
    airtelNumber: string;
    airtelName: string;
    recipientPhone: string;
    price: string;
  };
}

export function PaymentTerminal({ intentId, details }: PaymentTerminalProps) {
  const [tid, setTid] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const normalizedTid = tid.trim().toUpperCase();
  const showValidationError = normalizedTid.length > 0 && !normalizedTid.startsWith("TID");
  const isDisabled = isSubmitting || normalizedTid.length === 0 || showValidationError;

  const handleSubmit = async (event: React.FormEvent | React.MouseEvent) => {
    event.preventDefault();

    if (isDisabled) {
      return;
    }

    setIsSubmitting(true);

    try {
      await submitPaymentWithTID(intentId, normalizedTid);
    } catch (error) {
      console.error(error);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Card className="overflow-hidden border-slate-200">
        <CardHeader className="border-b border-slate-100 bg-surface">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm sm:col-span-2">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Order Summary</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div>
                  <p className="text-sm text-slate-500">Item</p>
                  <p className="mt-1 font-bold text-slate-900">{details.itemTitle}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Shop</p>
                  <p className="mt-1 font-bold text-slate-900">{details.shopName}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Amount</p>
                  <p className="mt-1 text-xl font-black tracking-tight text-slate-900">{details.price}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[24px] bg-slate-900 p-4 text-white shadow-soft">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Recipient</p>
              <p className="mt-3 text-base font-bold">{details.recipientPhone}</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 p-6 pt-6 sm:p-7">
          <div className="rounded-[28px] border border-orange-100 bg-[linear-gradient(135deg,rgba(249,115,22,0.10),rgba(255,255,255,1)_58%)] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-orange shadow-sm">
                  <Landmark className="h-4 w-4" />
                  Send funds directly to the shop
                </div>
                <div>
                  <p className="text-sm text-slate-500">Registered Business Name</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">{details.airtelName}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Airtel Money Number</p>
                  <div className="mt-2 flex items-center gap-3">
                    <p className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                      {details.airtelNumber}
                    </p>
                    <CopyButton value={details.airtelNumber} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[24px] border border-slate-200 bg-surface p-5">
              <div className="flex items-start gap-3">
                <div className="rounded-2xl bg-white p-3 shadow-sm">
                  <ReceiptText className="h-5 w-5 text-brand-orange" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Use the SMS receipt</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    After sending the money, copy the Airtel transaction ID exactly as shown.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-200 bg-surface p-5">
              <div className="flex items-start gap-3">
                <div className="rounded-2xl bg-white p-3 shadow-sm">
                  <ShieldCheck className="h-5 w-5 text-brand-orange" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Verification locks the gift</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    The recipient can reveal the voucher right after you submit the TID.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="space-y-2">
              <label htmlFor="tid" className="text-sm font-semibold text-slate-900">
                Enter Airtel Transaction ID (TID)
              </label>
              <Input
                id="tid"
                type="text"
                value={tid}
                onChange={(event) => setTid(event.target.value.toUpperCase())}
                placeholder="TID: PP260328.0911.Q45686"
                className="h-14 font-mono text-base uppercase tracking-[0.18em]"
              />
              {showValidationError && (
                <p className="text-sm font-medium text-rose-600">
                  Start with the `TID` from the Airtel SMS so the transfer can be verified cleanly.
                </p>
              )}
            </div>

            <Button type="submit" variant="brand" size="lg" className="w-full" disabled={isDisabled}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Submitting payment...
                </>
              ) : (
                <>
                  Submit Payment
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
