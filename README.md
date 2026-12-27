# Dramora — mini-serii de dramă maximă

Platformă de mini-serii verticale în română (concurent ReelsShort / ReelShort), construită cu Next.js, găzduită pe Vercel, cod pe GitHub.

## Funcții (MVP)
- Catalog de serii cu postere, gen, sinopsis
- Player vertical 9:16 cu episodul 1 real („Soția întoarsă din morți”)
- Primele 3 episoade gratuite, restul deblocate cu monede (30/episod)
- Portofel de monede + episoade deblocate salvate local
- Like, salvare, distribuire
- Pachete de monede + abonament VIP (UI)
- Secțiune creatori (70% din venituri)

## Rulare locală
```bash
npm install
npm run dev
```

## Deploy
1. `git init && git add . && git commit -m "Dramora MVP"`
2. Creează repo pe GitHub și `git push`
3. Importă repo-ul în Vercel → Deploy (framework: Next.js, fără variabile de mediu pentru MVP)

## Următorii pași
- Autentificare (NextAuth / Clerk)
- Plăți reale (Stripe) pentru monede și VIP
- Video găzduit pe CDN (Mux / Cloudflare Stream) în loc de /public
- Upload pentru creatori + moderare
- Aplicații mobile (PWA mai întâi)

## Arhitectură planificată
- **Frontend:** Next.js pe Vercel (PWA instalabilă pe telefon)
- **Cod:** GitHub (cont pe vipera.vipera11@gmail.com)
- **Bază de date + Auth:** Supabase (conectat cu GitHub) — utilizatori, monede, episoade deblocate, lista mea, progres vizionare
- **Plăți:** Stripe (pachete monede + VIP)
- **Video:** CDN (Mux / Cloudflare Stream) când catalogul crește
- **Aplicație mobilă:** PWA acum → Capacitor pentru App Store / Google Play
