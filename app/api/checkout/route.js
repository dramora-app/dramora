import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const PACKS = {
  coins300: { name: "300 monede Serialeo", amount: 1999, coins: 300, mode: "payment" },
  coins900: { name: "900 monede Serialeo", amount: 4499, coins: 900, mode: "payment" },
  vip: { name: "VIP Serialeo (lunar)", amount: 3999, coins: 0, mode: "subscription" },
};

export async function POST(req) {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) return Response.json({ error: "Eroare la plată. Încearcă din nou." }, { status: 503 });
  const { pack, coupon } = await req.json().catch(() => ({}));
  const p = PACKS[pack];
  if (!p) return Response.json({ error: "Pachet invalid." }, { status: 400 });

  const auth = req.headers.get("authorization") || "";
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: auth } },
  });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Trebuie să fii logat." }, { status: 401 });

  try {
  let amount = p.amount, couponCode = "";
  if (coupon) {
    const { data: c } = await supabase.from("coupons").select("*").eq("code", String(coupon).trim().toUpperCase()).maybeSingle();
    if (!c || !c.active) return Response.json({ error: "Cod de reducere invalid." }, { status: 400 });
    if (c.expires_at && new Date(c.expires_at) < new Date()) return Response.json({ error: "Codul de reducere a expirat." }, { status: 400 });
    if (c.max_uses && c.used_count >= c.max_uses) return Response.json({ error: "Codul de reducere a fost folosit de prea multe ori." }, { status: 400 });
    amount = Math.max(200, Math.round(p.amount * (100 - c.percent_off) / 100));
    couponCode = c.code;
  }
  const stripe = new Stripe(secret);
  const origin = req.headers.get("origin") || "https://www.serialeo.com";
  const session = await stripe.checkout.sessions.create({
    mode: p.mode,
    allowed_payment_method_types: ["card"],
    customer_email: user.email,
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "ron",
        unit_amount: amount,
        product_data: { name: p.name },
        ...(p.mode === "subscription" ? { recurring: { interval: "month" } } : {}),
      },
    }],
    metadata: { user_id: user.id, pack, coins: String(p.coins), coupon: couponCode },
    // Metadata pe abonament, ca webhook-ul invoice.paid să știe cui prelungește VIP-ul la reînnoire.
    ...(p.mode === "subscription" ? { subscription_data: { metadata: { user_id: user.id, pack } } } : {}),
    success_url: `${origin}/profile?plata=ok`,
    cancel_url: `${origin}/?plata=anulata`,
  });
  return Response.json({ url: session.url });
  } catch (e) { console.error("stripe checkout", e); return Response.json({ error: e.message || "Eroare Stripe." }, { status: 500 }); }
}
