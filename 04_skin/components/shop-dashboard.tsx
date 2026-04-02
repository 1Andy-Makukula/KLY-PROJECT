"use client";

import { useEffect, useState } from "react";
import { Loader2, Radio, TrendingUp, WalletCards } from "lucide-react";

import { getShopMetrics, type ShopDashboardMetrics } from "@/app/redeem/actions";
import { RedeemForm } from "@/components/redeem-form";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/types";

type Props = {
  shopId: string;
  shopName: string;
};

export function ShopDashboard({ shopId, shopName }: Props) {
  const [metrics, setMetrics] = useState<ShopDashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getShopMetrics(shopId).then((data) => {
      setMetrics(data);
      setLoading(false);
    });
  }, [shopId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        <span className="ml-3 text-sm text-slate-500">Loading POS dashboard...</span>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="rounded-[28px] border border-rose-200 bg-rose-50 p-6 text-center text-sm font-medium text-rose-700">
        Failed to load shop metrics.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Main POS</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">{shopName} POS</h2>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
          <Radio className="h-4 w-4" />
          Online
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-slate-200 bg-surface">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-500">7-Day Sales</p>
                <p className="mt-3 text-3xl font-black tracking-tight text-slate-900">
                  {formatPrice(metrics.thisWeekRevenue, "ZMW")}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-3 shadow-sm">
                <TrendingUp className="h-5 w-5 text-analytics-indigo" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-surface">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-500">Pending Gifts</p>
                <p className="mt-3 text-3xl font-black tracking-tight text-slate-900">
                  {metrics.pendingOrders.length}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-3 shadow-sm">
                <WalletCards className="h-5 w-5 text-analytics-indigo" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200">
        <CardContent className="space-y-5 p-5 sm:p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-orange">Claim Engine</p>
            <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-900">
              Enter 6-Character Customer Code
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Use the voucher code from the customer’s phone, then move into the final handover check.
            </p>
          </div>

          <RedeemForm />
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Live Queue</p>
            <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-900">Paid but not yet collected</h3>
          </div>
          <div className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-analytics-indigo">
            {metrics.pendingOrders.length} pending
          </div>
        </div>

        {metrics.pendingOrders.length === 0 ? (
          <Card className="border-dashed border-slate-300 bg-surface">
            <CardContent className="p-8 text-center text-sm leading-6 text-slate-600">
              No pending gifts right now. New paid orders will appear here in real time.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {metrics.pendingOrders.map((order) => (
              <Card key={order.id} className="border-slate-200">
                <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-lg font-extrabold text-slate-900">{order.title}</p>
                    <p className="text-sm text-slate-500">Sender: {order.senderName}</p>
                    <p className="text-sm text-slate-500">{order.date}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="rounded-full bg-orange-50 px-3 py-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-orange">
                      Code: {order.claimCode}
                    </div>
                    <div className="rounded-full bg-slate-900 px-3 py-2 text-xs font-bold uppercase tracking-[0.18em] text-white">
                      TID: {order.transactionId}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
