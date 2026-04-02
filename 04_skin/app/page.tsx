import Link from "next/link";
import { ArrowUpRight, Gift, Sparkles, Store } from "lucide-react";

import { ItemCard } from "@/components/item-card";
import { SenderShell } from "@/components/sender-shell";
import { Card, CardContent } from "@/components/ui/card";
import { getSupabase } from "@/lib/supabase";
import { formatPrice } from "@/lib/types";
import type { FeedItem } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getFeedItems(): Promise<{ shops: string[]; items: FeedItem[] }> {
  const supabase = getSupabase();

  const { data, error } = await supabase
    .from("items")
    .select("id, title, description, price_amount, currency, eta, in_stock, image_url, shops ( name )")
    .eq("in_stock", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[KithLy] Failed to fetch items:", error.message);
    return { shops: [], items: [] };
  }

  const items: FeedItem[] = (data ?? []).map((row: any) => ({
    id: row.id,
    shop: row.shops?.name ?? "Unknown shop",
    title: row.title,
    description: row.description ?? null,
    price: formatPrice(row.price_amount, row.currency),
    eta: row.eta ?? "Redeem in-store",
    image_url: row.image_url ?? null,
  }));

  return {
    shops: Array.from(new Set(items.map((item) => item.shop))),
    items,
  };
}

export default async function HomePage() {
  const { shops, items } = await getFeedItems();

  return (
    <SenderShell
      eyebrow="Sender Flow"
      title="Send gifts instantly to friends back home."
      description="Choose a real product from a trusted local shop, enter the recipient details, and complete payment directly to the merchant in a clean guided flow."
    >
      <section className="space-y-8">
        <div className="grid gap-4 lg:grid-cols-[1.25fr,0.75fr]">
          <Card className="overflow-hidden border-slate-200 bg-[linear-gradient(135deg,rgba(249,115,22,0.1),rgba(255,255,255,1)_55%)]">
            <CardContent className="p-6 sm:p-8">
              <div className="grid gap-6 lg:grid-cols-[1fr,220px] lg:items-end">
                <div className="space-y-5">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-slate-500 shadow-sm">
                    <Sparkles className="h-4 w-4 text-brand-orange" />
                    Instant local gifting
                  </div>
                  <div className="space-y-3">
                    <h2 className="max-w-xl text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                      Pick the item, pay the shop, and share the gift link on WhatsApp.
                    </h2>
                    <p className="max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                      KithLy keeps the flow simple: no cash ambiguity, just direct-to-shop settlement and a recipient voucher the merchant can verify in seconds.
                    </p>
                  </div>
                </div>

                <div className="grid gap-3">
                  <div className="rounded-[24px] border border-white bg-white/90 p-4 shadow-soft">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Trusted shops</p>
                    <p className="mt-2 text-3xl font-black text-slate-900">{shops.length || 0}</p>
                  </div>
                  <div className="rounded-[24px] border border-white bg-slate-900 p-4 text-white shadow-soft">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Available gifts</p>
                    <p className="mt-2 text-3xl font-black">{items.length || 0}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <Card className="bg-surface">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <div className="rounded-2xl bg-white p-3 shadow-sm">
                    <Gift className="h-5 w-5 text-brand-orange" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">1. Start with a product</p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Browse a local bakery or grocery item and jump straight into checkout.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-surface">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <div className="rounded-2xl bg-white p-3 shadow-sm">
                    <Store className="h-5 w-5 text-brand-orange" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">2. Settle directly with the shop</p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      Copy the merchant number, submit the Airtel TID, and unlock the claim link.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {shops.length > 0 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {shops.map((shop) => (
              <div
                key={shop}
                className="whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-600"
              >
                {shop}
              </div>
            ))}
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-400">Storefront</p>
              <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-900">
                Ready-to-send gifts
              </h3>
            </div>

            <Link
              href="/track"
              className="hidden items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white sm:inline-flex"
            >
              Track a lost link
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <ItemCard
                key={item.id}
                shopName={item.shop}
                item={{
                  title: item.title,
                  description: item.description,
                  price: item.price,
                  image_url: item.image_url,
                }}
                sendHref={`/send/${item.id}`}
              />
            ))}
          </div>
        </div>

        {items.length === 0 && (
          <Card className="border-dashed border-slate-300 bg-surface">
            <CardContent className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
              <div className="rounded-full bg-white p-4 shadow-sm">
                <Gift className="h-6 w-6 text-brand-orange" />
              </div>
              <div>
                <p className="text-lg font-bold text-slate-900">No items are live right now</p>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
                  Once a merchant publishes stock, giftable products will appear here with direct checkout.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="pt-2 text-center sm:hidden">
          <Link href="/track" className="text-sm font-semibold text-brand-orange">
            Track a lost link
          </Link>
        </div>
      </section>
    </SenderShell>
  );
}
