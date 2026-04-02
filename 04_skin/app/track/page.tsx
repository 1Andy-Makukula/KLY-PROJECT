"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { format } from "date-fns";

import { findLostGift, type TrackResult } from "@/app/track/actions";
import { SenderShell } from "@/components/sender-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function TrackPage() {
  const [senderName, setSenderName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<TrackResult[] | null>(null);

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setError("");
    setResults(null);

    const response = await findLostGift(senderName, recipientPhone);

    if (response.error) {
      setError(response.error);
    } else if (response.intents) {
      setResults(response.intents);
    }

    setIsLoading(false);
  };

  return (
    <SenderShell
      eyebrow="Recovery"
      title="Track a lost link"
      description="Enter the original sender name and recipient phone number. We will surface recent gift records you can reopen and share again."
    >
      <div className="mx-auto max-w-2xl space-y-6">
        <Card className="border-slate-200">
          <CardHeader className="border-b border-slate-100 bg-surface">
            <div className="space-y-2">
              <div className="inline-flex w-fit rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-brand-orange shadow-sm">
                Lost Link Recovery
              </div>
              <CardTitle className="text-2xl">Find My Gift</CardTitle>
            </div>
          </CardHeader>

          <CardContent className="space-y-5 p-6 pt-6 sm:p-7">
            <form onSubmit={handleSearch} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-900">Your Name</label>
                <Input
                  value={senderName}
                  onChange={(event) => setSenderName(event.target.value)}
                  placeholder="e.g. Andy"
                  required
                  className="h-14"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-900">Recipient&apos;s Phone Number</label>
                <Input
                  value={recipientPhone}
                  onChange={(event) => setRecipientPhone(event.target.value)}
                  placeholder="e.g. 097 XXX XXXX"
                  required
                  className="h-14"
                />
              </div>

              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  {error}
                </div>
              )}

              <Button type="submit" variant="brand" size="lg" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  "Searching..."
                ) : (
                  <>
                    Find My Gift
                    <Search className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {results && (
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-400">Search Results</p>
            {results.map((intent) => (
              <Link key={intent.id} href={`/pay/${intent.id}`} className="block">
                <Card className="border-slate-200 transition hover:-translate-y-0.5 hover:border-orange-200">
                  <CardContent className="flex items-center justify-between gap-4 p-5">
                    <div>
                      <p className="text-lg font-extrabold text-slate-900">{intent.title}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {format(new Date(intent.date), "MMM d, yyyy")} · {intent.status}
                      </p>
                    </div>
                    <div className="rounded-full bg-orange-50 p-3 text-brand-orange">
                      <ArrowRight className="h-5 w-5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </SenderShell>
  );
}
