"use server";

import { redirect } from "next/navigation";

export type CreateIntentState = {
    error?: string;
};

// ---------------------------------------------------------------------------
// Gateway configuration
// ---------------------------------------------------------------------------
const GATEWAY_URL = process.env.NEXT_PUBLIC_GATEWAY_URL || "http://127.0.0.1:8000";
const INTERNAL_KEY = process.env.KITHLY_INTERNAL_KEY || "kithly-internal-secret";

export async function createIntent(
    _prev: CreateIntentState,
    formData: FormData
): Promise<CreateIntentState> {
    const itemId     = formData.get("itemId") as string;
    const senderName = (formData.get("senderName") as string)?.trim();
    const phone      = (formData.get("phone") as string)?.trim();
    const amount     = parseFloat((formData.get("amount") as string) || "0");

    // ── Validation ──────────────────────────────────────────
    if (!itemId) {
        return { error: "No item selected." };
    }

    if (!senderName || senderName.length < 2) {
        return { error: "Please enter your name so the recipient knows who the gift is from." };
    }

    if (!phone || phone.length < 6) {
        return { error: "Please enter a valid recipient phone number." };
    }

    if (!amount || amount <= 0) {
        return { error: "Invalid item price. Please try again." };
    }

    // ── POST to Python Gateway (no direct DB writes) ────────
    // This is a server-to-server call from Next.js server action
    // to the internal FastAPI endpoint. No user JWT needed.
    let txId: string | undefined;

    try {
        const res = await fetch(`${GATEWAY_URL}/api/internal/queue-intent`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Internal-Key": INTERNAL_KEY,
            },
            body: JSON.stringify({
                item_id: itemId,
                sender_name: senderName,
                phone: phone,
                amount: amount,
            }),
        });

        if (!res.ok) {
            const body = await res.text();
            console.error("[KithLy] Gateway error:", res.status, body);
            return { error: "Could not create the gift intent. Please try again." };
        }

        const data = await res.json();
        txId = data.tx_id;

        if (!txId) {
            console.error("[KithLy] Gateway returned no tx_id:", data);
            return { error: "Could not create the gift intent. Please try again." };
        }
    } catch (err: unknown) {
        console.error("[KithLy] Gateway fetch failed:", err);
        return { error: "Could not reach the payment server. Please try again." };
    }

    // ── Redirect to payment page with the gateway-issued tx_id ──
    // Placed outside try/catch because redirect() throws a NEXT_REDIRECT
    // error internally which must not be caught.
    redirect(`/pay/${txId}`);
}
