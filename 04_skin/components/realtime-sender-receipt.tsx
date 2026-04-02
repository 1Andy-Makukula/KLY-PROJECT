"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { CheckCircle2, Clock3, PartyPopper, ShieldCheck } from "lucide-react";

import { SenderShell } from "@/components/sender-shell";
import { ShareWhatsAppButton } from "@/components/share-whatsapp-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export type SenderReceiptDetails = {
  id: string;
  status: string;
  claimCode: string;
  itemTitle: string;
  shopName: string;
  price: string;
  senderName: string;
  recipientPhone: string;
};

type Props = {
  details: SenderReceiptDetails;
  whatsappMessageTemplate: string;
};

export function RealtimeSenderReceipt({ details, whatsappMessageTemplate }: Props) {
  const [liveStatus, setLiveStatus] = useState(details.status);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(url, key);

    const channel = supabase
      .channel(`sender-receipt-${details.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "intents",
          filter: `id=eq.${details.id}`,
        },
        (payload) => {
          const newStatus = payload.new?.status;
          if (newStatus) {
            setLiveStatus(newStatus as string);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [details.id]);

  if (liveStatus === "redeemed") {
    return (
      <SenderShell
        eyebrow="Delivered"
        title="Gift delivered successfully."
        description="The merchant has validated the voucher and handed over the item. Your direct-to-shop gift loop is complete."
      >
        <div className="mx-auto max-w-2xl">
          <Card className="overflow-hidden border-0 bg-[linear-gradient(135deg,#10b981,#059669)] text-white">
            <CardContent className="relative p-8 text-center sm:p-10">
              <div className="absolute -right-8 top-6 opacity-15">
                <PartyPopper className="h-32 w-32" />
              </div>
              <div className="relative mx-auto flex max-w-md flex-col items-center gap-5">
                <div className="rounded-full bg-white/20 p-4 backdrop-blur">
                  <CheckCircle2 className="h-12 w-12" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-3xl font-black tracking-tight">Gift Secured and Collected!</h2>
                  <p className="text-sm leading-7 text-emerald-50 sm:text-base">
                    {details.recipientPhone} has collected {details.itemTitle} from {details.shopName}.
                  </p>
                </div>
                <div className="w-full rounded-[24px] bg-white/15 p-5 text-left">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-100">Receipt</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-emerald-100">Item</p>
                      <p className="mt-1 font-bold">{details.itemTitle}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-emerald-100">Price</p>
                      <p className="mt-1 font-bold">{details.price}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-emerald-100">Recipient</p>
                      <p className="mt-1 font-bold">{details.recipientPhone}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="mt-6">
            <Link href="/" className="block">
              <Button size="lg" className="w-full">
                Send Another Gift
              </Button>
            </Link>
          </div>
        </div>
      </SenderShell>
    );
  }

  const isPendingApproval = liveStatus !== "paid";

  return (
    <SenderShell
      eyebrow={isPendingApproval ? "Payment Submitted" : "Success & Share"}
      title={isPendingApproval ? "Gift is almost ready." : "Gift Secured!"}
      description={
        isPendingApproval
          ? "Your payment has been submitted. The page will update automatically if the status changes."
          : "Payment is locked in. Share the gift link with the recipient on WhatsApp so they can reveal their claim code."
      }
    >
      <div className="mx-auto max-w-2xl space-y-6">
        <Card className="overflow-hidden border-slate-200">
          <CardContent className="relative p-8 sm:p-10">
            <div className="absolute right-6 top-6 h-24 w-24 rounded-full bg-orange-100 blur-2xl" />
            <div className="relative flex flex-col items-center gap-5 text-center">
              <div
                className={`rounded-full p-4 ${
                  isPendingApproval ? "bg-slate-100 text-slate-500" : "bg-orange-100 text-brand-orange"
                }`}
              >
                {isPendingApproval ? <Clock3 className="h-12 w-12" /> : <PartyPopper className="h-12 w-12" />}
              </div>

              <div className="space-y-2">
                <h2 className="text-3xl font-black tracking-tight text-slate-900">
                  {isPendingApproval ? "Waiting for verification" : "Gift Secured!"}
                </h2>
                <p className="max-w-lg text-sm leading-7 text-slate-600 sm:text-base">
                  {isPendingApproval
                    ? "The merchant is confirming the transfer. Once approved, the recipient can reveal the voucher instantly."
                    : "Everything checks out. Share the link below so the recipient can open the WhatsApp landing page and reveal the voucher."}
                </p>
              </div>

              <div className="grid w-full gap-3 rounded-[28px] border border-slate-200 bg-surface p-5 text-left sm:grid-cols-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Item</p>
                  <p className="mt-2 font-bold text-slate-900">{details.itemTitle}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Price</p>
                  <p className="mt-2 font-bold text-slate-900">{details.price}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Recipient Phone</p>
                  <p className="mt-2 font-bold text-slate-900">{details.recipientPhone}</p>
                </div>
              </div>

              <div className="w-full rounded-[24px] border border-slate-200 bg-white p-5 text-left">
                <div className="flex items-start gap-3">
                  <div className="rounded-2xl bg-orange-50 p-3">
                    <ShieldCheck className="h-5 w-5 text-brand-orange" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Claim code on standby</p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Voucher code: <span className="font-mono font-bold tracking-[0.2em] text-slate-900">{details.claimCode}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4 rounded-[28px] border border-slate-200 bg-white p-5 shadow-soft sm:p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Share Receipt</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              The link opens a celebratory landing page for the recipient and reveals the 6-character voucher when they tap through.
            </p>
          </div>

          <div className="rounded-[24px] bg-surface p-4 text-sm leading-7 text-slate-600">
            {whatsappMessageTemplate.replace("[CLAIM_URL]", "https://kithly.app/claim/...")}
          </div>

          <ShareWhatsAppButton
            messageTemplate={whatsappMessageTemplate}
            claimCode={details.claimCode}
            recipientPhone={details.recipientPhone}
          />

          <div className="text-center">
            <Link href="/track" className="text-sm font-semibold text-slate-500 hover:text-brand-orange">
              Track a lost link
            </Link>
          </div>
        </div>
      </div>
    </SenderShell>
  );
}
