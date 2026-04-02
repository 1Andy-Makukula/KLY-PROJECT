import { notFound } from "next/navigation";

import { PaymentTerminal } from "@/components/payment-terminal";
import { RealtimeSenderReceipt } from "@/components/realtime-sender-receipt";
import { SenderShell } from "@/components/sender-shell";
import { getSupabase } from "@/lib/supabase";
import { formatPrice } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ intentId: string }>;
};

async function getIntentDetails(intentId: string) {
  const supabase = getSupabase();

  const { data: intent, error } = await supabase
    .from("intents")
    .select(`
      id, status, claim_code, sender_phone, sender_name, recipient_phone, message,
      items ( title, price_amount, currency, shops ( name, airtel_number, airtel_name ) )
    `)
    .eq("id", intentId)
    .single();

  if (error || !intent) {
    return null;
  }

  const itemData = Array.isArray(intent.items) ? intent.items[0] : intent.items;
  const shopData = Array.isArray((itemData as any)?.shops) ? (itemData as any)?.shops[0] : (itemData as any)?.shops;

  return {
    id: intent.id,
    status: intent.status,
    claimCode: intent.claim_code,
    itemTitle: (itemData as any)?.title || "Unknown item",
    shopName: (shopData as any)?.name || "Unknown shop",
    airtelNumber: (shopData as any)?.airtel_number || "Contact Admin",
    airtelName: (shopData as any)?.airtel_name || "Unknown",
    price: formatPrice((itemData as any)?.price_amount || 0, (itemData as any)?.currency || "ZMW"),
    senderName: intent.sender_name || "Sender",
    recipientPhone: intent.recipient_phone || "",
    message: intent.message,
  };
}

export default async function PayPage({ params }: Props) {
  const { intentId } = await params;

  if (!intentId) {
    notFound();
  }

  const details = await getIntentDetails(intentId);

  if (!details) {
    notFound();
  }

  if (details.status !== "created") {
    const whatsappMessageTemplate = details.message
      ? `Hi! ${details.senderName} sent you a ${details.itemTitle} from ${details.shopName}. They said: "${details.message}". Open your KithLy link to collect your code: [CLAIM_URL]`
      : `Hi! ${details.senderName} sent you a ${details.itemTitle} from ${details.shopName}. Open your KithLy link to collect your code: [CLAIM_URL]`;

    return (
      <RealtimeSenderReceipt
        details={details}
        whatsappMessageTemplate={whatsappMessageTemplate}
      />
    );
  }

  return (
    <SenderShell
      eyebrow="Payment Terminal"
      title="Send funds directly to the shop."
      description={`Transfer ${details.price} to ${details.shopName}, then enter the Airtel transaction ID to secure the gift for ${details.recipientPhone}.`}
    >
      <PaymentTerminal intentId={details.id} details={details} />
    </SenderShell>
  );
}
