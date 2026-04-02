"use client";

import Image from "next/image";
import Link from "next/link";
import { Croissant, ShoppingBag, Store } from "lucide-react";

interface Item {
  title: string;
  description: string | null;
  price: string;
  image_url?: string | null;
}

interface ItemCardProps {
  shopName: string;
  item: Item;
  sendHref: string;
}

function PlaceholderArt({ title }: { title: string }) {
  const isBakery = /bread|pastry|cake|donut|bakery/i.test(title);
  const Icon = isBakery ? Croissant : ShoppingBag;

  return (
    <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(249,115,22,0.18),rgba(248,250,252,0.9)_60%,rgba(255,255,255,1))]">
      <div className="absolute -right-6 top-4 h-24 w-24 rounded-full bg-orange-200/40 blur-2xl" />
      <div className="absolute -left-4 bottom-0 h-20 w-20 rounded-full bg-slate-200/70 blur-2xl" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="rounded-[28px] border border-white/90 bg-white/85 p-5 shadow-soft">
          <Icon className="h-10 w-10 text-brand-orange" />
        </div>
      </div>
    </div>
  );
}

export function ItemCard({ shopName, item, sendHref }: ItemCardProps) {
  return (
    <Link
      href={sendHref}
      className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-soft transition duration-200 hover:-translate-y-1 hover:border-orange-200 hover:shadow-card"
    >
      <div className="relative aspect-[0.95] overflow-hidden bg-surface">
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt={item.title}
            fill
            className="object-cover transition duration-300 group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
          />
        ) : (
          <PlaceholderArt title={item.title} />
        )}

        <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 shadow-sm backdrop-blur">
          <Store className="h-3.5 w-3.5 text-brand-orange" />
          {shopName}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-2">
          <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-slate-900 sm:text-lg">
            {item.title}
          </h3>
          {item.description && (
            <p className="line-clamp-2 text-sm leading-6 text-slate-500">{item.description}</p>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">Price</p>
            <p className="mt-1 text-lg font-black tracking-tight text-slate-900">{item.price}</p>
          </div>

          <div className="rounded-full bg-orange-50 px-3 py-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-orange transition group-hover:bg-slate-900 group-hover:text-white">
            Checkout
          </div>
        </div>
      </div>
    </Link>
  );
}
