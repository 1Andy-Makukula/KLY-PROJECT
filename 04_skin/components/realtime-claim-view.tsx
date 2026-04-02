"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { createClient } from "@supabase/supabase-js";
import { Gift, MapPinned, Sparkles, Ticket } from "lucide-react";

import { SenderShell } from "@/components/sender-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export type ClaimDetails = {
  status: string;
  claimCode: string;
  senderName: string;
  message: string;
  itemTitle: string;
  imageUrl: string | null;
  shopName: string;
  shopLocation: string;
};

type Props = {
  initialDetails: ClaimDetails;
};

function formatVoucherCode(code: string) {
  if (code.includes("-")) {
    return code;
  }

  return `${code.slice(0, 3)}-${code.slice(3, 6)}`;
}

export function RealtimeClaimView({ initialDetails }: Props) {
  const [status, setStatus] = useState(initialDetails.status);
  const [isRevealed, setIsRevealed] = useState(false);
  const details = initialDetails;

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const supabase = createClient(url, key);

    const channel = supabase
      .channel(`claim-${details.claimCode}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "intents",
          filter: `claim_code=eq.${details.claimCode}`,
        },
        (payload) => {
          const nextStatus = payload.new?.status;
          if (nextStatus) {
            setStatus(nextStatus as string);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [details.claimCode]);

  if (status === "created" || status === "payment_submitted") {
    return (
      <SenderShell
        eyebrow="Incoming Gift"
        title={`${details.senderName} is preparing your gift.`}
        description="This page updates automatically. As soon as payment is confirmed, you’ll be able to reveal your claim code."
      >
        <div className="mx-auto max-w-xl">
          <Card className="overflow-hidden border-slate-200">
            <CardContent className="relative p-8 text-center sm:p-10">
              <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top,rgba(249,115,22,0.16),transparent_60%)]" />
              <div className="relative flex flex-col items-center gap-5">
                <div className="ticket-dots rounded-[32px] border border-slate-200 bg-white p-6">
                  <Gift className="h-16 w-16 text-brand-orange" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-3xl font-black tracking-tight text-slate-900">Gift on the way</h2>
                  <p className="max-w-md text-sm leading-7 text-slate-600 sm:text-base">
                    The sender has started your order for {details.itemTitle}. Hold this page open if you want the reveal to happen instantly.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </SenderShell>
    );
  }

  if (!isRevealed) {
    return (
      <SenderShell
        eyebrow="Recipient Flow"
        title={`${details.senderName} just sent you a gift!`}
        description="Open your message, enjoy the note, and reveal the pickup voucher when you’re ready."
      >
        <div className="mx-auto max-w-2xl space-y-6">
          <Card className="overflow-hidden border-slate-200">
            <CardContent className="relative p-8 sm:p-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(249,115,22,0.18),transparent_38%),linear-gradient(180deg,#fff,rgba(248,250,252,1))]" />
              <div className="absolute -right-6 top-6 h-28 w-28 rounded-full bg-orange-100 blur-2xl" />
              <div className="relative flex flex-col items-center gap-6 text-center">
                <div className="relative">
                  <div className="absolute inset-0 animate-pulse rounded-full bg-orange-200/50 blur-2xl" />
                  <div className="relative rounded-[32px] border border-white bg-white p-6 shadow-soft">
                    {details.imageUrl ? (
                      <div className="relative h-28 w-28 overflow-hidden rounded-[24px]">
                        <Image src={details.imageUrl} alt={details.itemTitle} fill className="object-cover" />
                      </div>
                    ) : (
                      <div className="rounded-[24px] bg-orange-50 p-6">
                        <Gift className="h-16 w-16 text-brand-orange" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-orange shadow-sm">
                    <Sparkles className="h-4 w-4" />
                    Celebrate
                  </div>
                  <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                    {details.senderName} just sent you a gift!
                  </h2>
                </div>

                <div className="w-full max-w-xl rounded-[28px] border border-slate-200 bg-white p-5 text-left shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Message</p>
                  <p className="mt-3 text-base leading-7 text-slate-700">{details.message}</p>
                </div>

                <Button
                  variant="brand"
                  size="lg"
                  className="h-16 w-full max-w-md text-lg shadow-card animate-pulse"
                  onClick={() => setIsRevealed(true)}
                >
                  Reveal My Claim Code
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </SenderShell>
    );
  }

  return (
    <SenderShell
      eyebrow="Digital Voucher"
      title="Your claim code is ready."
      description={`Show this code to ${details.shopName} to claim your ${details.itemTitle}.`}
    >
      <div className="mx-auto max-w-2xl space-y-6">
        <Card className="overflow-hidden border-slate-900 bg-slate-900 text-white">
          <CardContent className="relative p-0">
            <div className="flex items-stretch">
              <div className="hidden w-10 flex-col justify-between py-6 sm:flex">
                <div className="ml-[-20px] h-10 w-10 rounded-full bg-white" />
                <div className="ml-[-20px] h-10 w-10 rounded-full bg-white" />
              </div>

              <div className="flex-1 p-8 sm:p-10">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-400">KithLy Voucher</p>
                    <h2 className="mt-2 text-2xl font-black tracking-tight">Claim Ticket</h2>
                  </div>
                  <div className="rounded-full bg-white/10 p-3">
                    <Ticket className="h-5 w-5 text-orange-300" />
                  </div>
                </div>

                <div className="mt-8 rounded-[28px] border border-white/10 bg-white/5 p-6 text-center">
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-400">The Code</p>
                  <p className="mt-4 font-mono text-5xl font-black tracking-[0.22em] text-white sm:text-6xl">
                    {formatVoucherCode(details.claimCode)}
                  </p>
                </div>

                <p className="mt-6 text-sm leading-7 text-slate-300 sm:text-base">
                  Show this code to {details.shopName} to claim your {details.itemTitle}.
                </p>
              </div>

              <div className="hidden w-10 flex-col justify-between py-6 sm:flex">
                <div className="mr-[-20px] h-10 w-10 rounded-full bg-white" />
                <div className="mr-[-20px] h-10 w-10 rounded-full bg-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-[1fr,220px]">
          <Card className="border-slate-200">
            <CardContent className="flex items-center gap-4 p-5">
              {details.imageUrl ? (
                <div className="relative h-20 w-20 overflow-hidden rounded-[22px]">
                  <Image src={details.imageUrl} alt={details.itemTitle} fill className="object-cover" />
                </div>
              ) : (
                <div className="rounded-[22px] bg-orange-50 p-5">
                  <Gift className="h-10 w-10 text-brand-orange" />
                </div>
              )}

              <div>
                <p className="text-sm text-slate-500">Voucher item</p>
                <p className="mt-1 text-lg font-extrabold text-slate-900">{details.itemTitle}</p>
                <p className="mt-1 text-sm text-slate-600">{details.shopName}</p>
              </div>
            </CardContent>
          </Card>

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-full min-h-24 gap-3"
            onClick={() => {
              const query = encodeURIComponent(`${details.shopName} ${details.shopLocation}`);
              window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, "_blank", "noopener,noreferrer");
            }}
          >
            <MapPinned className="h-5 w-5 text-brand-orange" />
            Get Directions to Shop
          </Button>
        </div>
      </div>
    </SenderShell>
  );
}
