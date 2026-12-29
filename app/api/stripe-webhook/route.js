import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

// Webhook Stripe: creditare automată monede + VIP, inclusiv reînnoirea lunară VIP.
// Garanții:
//  - idempotență: fiecare event.id se procesează o singură dată (tabel stripe_events),
//    deci retry-urile Stripe nu creditează de două ori;
//  - erorile de scriere în baza de date întorc 500, ca Stripe să reîncerce,
//    în loc de 200 cu clientul plătit și necreditat (cum s-a întâmplat azi);
//  - invoice.paid cu billing_reason=subscription_cycle prelungește VIP-ul la reînnoire.
export async function POST(req) {
  const secret = process.env.STRIPE_SECRET_KEY;
  const whSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !whSecret) return new Response("not configured", { status: 503 });
  const stripe = new Stripe(secret);
  const body = await req.text();
  let event;
  try {
    event = stripe.webhooks.constructEvent(body, req.headers.get("stripe-signature"), whSecret);
  } catch {
    return new Response("bad signature", { status: 400 });
  }

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

  // Revendică evenimentul. Dacă există deja, a fost procesat: răspundem 200 fără dublare.
  const claim = await supabase.from("stripe_events").insert({ id: event.id, type: event.type });
  if (claim.error) {
    if (claim.error.code === "23505") return Response.json({ received: true, duplicate: true });
    console.error("stripe_events claim", claim.error);
    return new Response("db error", { status: 500 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const s = event.data.object;
      const userId = s.metadata?.user_id;
      const coins = parseInt(s.metadata?.coins || "0", 10);
      const pack = s.metadata?.pack;
      if (!userId) throw new Error("checkout.session.completed fără user_id în metadata");
      if (coins > 0) {
        const { error } = await supabase.rpc("credit_coins", { p_user: userId, p_amount: coins });
        if (error) throw error;
      }
      if (s.metadata?.coupon) {
        const { error } = await supabase.rpc("increment_coupon_use", { p_code: s.metadata.coupon });
        if (error) throw error;
      }
      if (pack === "vip") await extendVip(supabase, userId);
    } else if (event.type === "invoice.paid") {
      const invoice = event.data.object;
      // Prima factură (subscription_create) e acoperită de checkout.session.completed.
      if (invoice.billing_reason === "subscription_cycle") {
        const userId = await userIdFromInvoice(stripe, invoice);
        if (!userId) throw new Error("invoice.paid fără user_id în metadata abonamentului");
        await extendVip(supabase, userId);
      }
    }
  } catch (e) {
    // Eliberăm revendicarea ca retry-ul Stripe să poată procesa evenimentul din nou.
    await supabase.from("stripe_events").delete().eq("id", event.id);
    console.error("stripe webhook", event.type, e);
    return new Response("processing error", { status: 500 });
  }
  return Response.json({ received: true });
}

async function extendVip(supabase, userId) {
  const { data, error } = await supabase.from("profiles").select("vip_until").eq("id", userId).single();
  if (error) throw error;
  const now = Date.now();
  const current = data?.vip_until ? new Date(data.vip_until).getTime() : 0;
  const base = Math.max(now, current);
  const until = new Date(base + 31 * 24 * 3600 * 1000).toISOString();
  const { error: upErr } = await supabase.from("profiles").update({ vip_until: until }).eq("id", userId);
  if (upErr) throw upErr;
}

async function userIdFromInvoice(stripe, invoice) {
  const fromInvoice =
    invoice.parent?.subscription_details?.metadata?.user_id ||
    invoice.subscription_details?.metadata?.user_id;
  if (fromInvoice) return fromInvoice;
  const subId = invoice.parent?.subscription_details?.subscription || invoice.subscription;
  if (!subId) return null;
  const sub = await stripe.subscriptions.retrieve(subId);
  return sub.metadata?.user_id || null;
}
