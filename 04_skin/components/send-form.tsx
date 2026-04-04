"use client";

import { useActionState } from "react";
import { MessageSquareText, Phone, User } from "lucide-react";

import { createIntent, type CreateIntentState } from "@/app/send/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type SendFormProps = {
  item: {
    id: string;
    shop: string;
    title: string;
    price: string;
    priceAmount: number;
  };
};

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="text-sm font-semibold text-slate-900">{children}</label>;
}

export function SendForm({ item }: SendFormProps) {
  const [state, formAction, isPending] = useActionState<CreateIntentState, FormData>(createIntent, {});

  return (
    <form action={formAction} className="mx-auto max-w-2xl">
      <input type="hidden" name="itemId" value={item.id} />
      <input type="hidden" name="amount" value={item.priceAmount} />

      <Card className="overflow-hidden border-slate-200">
        <CardHeader className="border-b border-slate-100 bg-surface">
          <div className="space-y-4">
            <div className="inline-flex w-fit rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-slate-400 shadow-sm">
              Checkout Setup
            </div>
            <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Order Summary</p>
              <div className="mt-3 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">{item.shop}</p>
                  <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900">{item.title}</h2>
                </div>
                <p className="text-2xl font-black tracking-tight text-slate-900">{item.price}</p>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 p-6 pt-6 sm:p-7">
          <div className="space-y-2">
            <FieldLabel>Your Name</FieldLabel>
            <div className="relative">
              <User className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-brand-orange" />
              <Input
                id="senderName"
                name="senderName"
                placeholder="e.g. Andy"
                required
                className="h-14 pl-11"
              />
            </div>
          </div>

          <div className="space-y-2">
            <FieldLabel>Recipient&apos;s WhatsApp/Phone Number</FieldLabel>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-brand-orange" />
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="e.g. 097 XXX XXXX"
                required
                className="h-14 pl-11"
              />
            </div>
          </div>

          <div className="space-y-2">
            <FieldLabel>Add a Gift Message</FieldLabel>
            <div className="relative">
              <MessageSquareText className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-brand-orange" />
              <Textarea
                id="message"
                name="message"
                placeholder="Happy Birthday bro, go grab a pastry on me!"
                className="min-h-32 pl-11 pt-4"
              />
            </div>
          </div>

          {state.error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {state.error}
            </div>
          )}

          <div className="rounded-[24px] border border-orange-100 bg-orange-50/70 p-4 text-sm leading-6 text-slate-600">
            KithLy sends a product claim, not a cash transfer. The recipient only gets their pickup code once the payment is submitted successfully.
          </div>

          <Button type="submit" variant="brand" size="lg" className="hidden w-full sm:inline-flex" disabled={isPending}>
            {isPending ? "Preparing checkout..." : "Proceed to Payment"}
          </Button>
        </CardContent>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:hidden">
        <Button type="submit" variant="brand" size="lg" className="w-full" disabled={isPending}>
          {isPending ? "Preparing checkout..." : "Proceed to Payment"}
        </Button>
      </div>
    </form>
  );
}
