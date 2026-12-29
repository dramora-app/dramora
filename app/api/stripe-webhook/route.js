import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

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

  if (event.type === "checkout.session.completed") {
    const s = event.data.object;
    const userId = s.metadata?.user_id;
    const coins = parseInt(s.metadata?.coins || "0", 10);
    const pack = s.metadata?.pack;
    if (userId) {
      const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
      if (coins > 0) {
        const { data } = await supabase.from("profiles").select("coins").eq("id", userId).single();
        await supabase.from("profiles").update({ coins: (data?.coins || 0) + coins }).eq("id", userId);
      }
      if (s.metadata?.coupon) {
        const { data: c } = await supabase.from("coupons").select("used_count").eq("code", s.metadata.coupon).maybeSingle();
        if (c) await supabase.from("coupons").update({ used_count: c.used_count + 1 }).eq("code", s.metadata.coupon);
      }
      if (pack === "vip") {
        const until = new Date(Date.now() + 31 * 24 * 3600 * 1000).toISOString();
        await supabase.from("profiles").update({ vip_until: until }).eq("id", userId);
      }
    }
  }
  return Response.json({ received: true });
}
