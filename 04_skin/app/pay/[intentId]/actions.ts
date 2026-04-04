"use server";

import { revalidatePath } from "next/cache";

// ---------------------------------------------------------------------------
// Gateway configuration
// ---------------------------------------------------------------------------
const GATEWAY_URL = process.env.NEXT_PUBLIC_GATEWAY_URL || "http://127.0.0.1:8000";
const INTERNAL_KEY = process.env.KITHLY_INTERNAL_KEY || "kithly-internal-secret";

export async function submitPaymentWithTID(intentId: string, transactionId: string) {
    // ── POST to Python Gateway (no direct DB writes) ────────
    // The gateway will handle the status transition via the C++ state machine.
    // This is a server-to-server call; no user JWT required.
    try {
        const res = await fetch(`${GATEWAY_URL}/api/gifts/${intentId}/pay`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Internal-Key": INTERNAL_KEY,
            },
            body: JSON.stringify({
                payment_ref: transactionId,
            }),
        });

        // 501 is expected while the endpoint is still a stub —
        // log it but don't crash the UI so the flow can be tested end-to-end.
        if (!res.ok && res.status !== 501) {
            const body = await res.text();
            console.error("[KithLy] Payment submission failed:", res.status, body);
            throw new Error("Failed to submit payment. Please try again.");
        }

        if (res.status === 501) {
            console.warn(
                "[KithLy] POST /api/gifts/:id/pay returned 501 (Not Implemented). " +
                "Payment recorded on frontend only — backend stub pending."
            );
        }
    } catch (err: unknown) {
        console.error("[KithLy] Gateway fetch error:", err);
        throw new Error("Failed to submit payment");
    }

    // Refresh the page so it jumps to State 2 (The WhatsApp Share screen)
    revalidatePath(`/pay/${intentId}`);
}
