# SERIALEO — REZUMAT COMPLET PENTRU MUSE

## Ce este
Platformă proprie de mini-serii verticale (60–70 secunde/episod), competitor ReelShort, design profesional modern gen Netflix, identitate albastru închis (legal distinctă). Numele final: **Serialeo** (domeniu ales serialeo.com). Live: https://dramora-phi.vercel.app (GitHub dramora-app/dramora, Vercel Hobby, Supabase ljpbvuivaujelocrrlkt, PWA instalabilă pe telefon).

## Regula de aur
**Concentrare maximă, calitate maximă, profesionalism maxim. Fără buguri, să meargă din prima. Verifică tot înainte să spui „gata”.**

## Bază de date — ABSOLUT TOTUL din DB, ZERO local
- Monede, VIP, episoade deblocate, Lista mea, progres vizionare, setări profil, grad admin, încadrare hero, vizualizări Top 10 — toate din Supabase.
- NIMIC în localStorage. Niciun număr afișat din cache local. Dacă baza zice 0, site-ul arată 0 peste tot, identic pe homepage, profil și pagina serialului.

## Acces și monetizare
- Episoadele se văd DOAR logat ȘI (cu abonament VIP SAU cu tokeni deblocat episodul).
- Niciun episod gratuit. La înscriere primești **90 de monede cadou** = primele 3 episoade la UN serial la alegere (nu la toate).
- Preț episod: 30 de monede. Pachete: 300 monede/19,99 lei, 900/44,99 lei, VIP 39,99 lei/lună, VIP anual 299,99 lei/an.
- Episod fără video publicat NU se poate debloca și NU se taxează.
- După terminarea unui episod, următorul rulează imediat automat dacă clientul are acces.
- Pe video deblocat există lacăt deschis 🔓: apăsat, reblochează episodul; redeblocarea costă din nou tokeni.
- VIP deblochează tot gratuit, fără scădere de monede.
- Deblocarea e salvată în DB și rămâne salvată.

## Admin CRM
- Gradul e setat DIN BAZA DE DATE (profiles.role). Admin: vipera.vipera11@gmail.com.
- Butonul **Admin CRM** apare DOAR pe contul cu grad admin, sus în navigație. Clienții normali nu-l văd, pagina /admin e interzisă pentru ei.
- În CRM: statistici, adăugare/scădere monede oricui, acordare/scoatere VIP, listă utilizatori cu căutare, abonamente.
- **Editor încadrare Hero**: alegi serialul, tragi imaginea stânga-dreapta și sus-jos cu mouse-ul într-o simulare exact ca pe site, slidere Stânga-Dreapta/Sus-Jos/Zoom, salvezi — și EXACT așa se afișează pe site-ul principal.

## Design
- Profesional, modern, gen Netflix, albastru închis. Fără elemente suprapuse, nimic „cheap”, fără template TikTok, fără violet-roz.
- Hero full-cover „ca prima dată” (NU poster-card), titlul și posterul se schimbă pe rând cu fiecare serial din Top 10, la câteva secunde, cu indicatori clicabili.
- Top 10 azi în România vine din baza de date, după cele mai vizionate seriale reale. Scroll cu săgeți/swipe, fără bară de scroll urâtă.
- Posterele nu taie capete, nu sunt prea întunecate.
- Mobile: rânduri orizontale swipeabile ca Netflix, nu coloane verticale uriașe; totul încadrat corect.
- Fără secțiune „Personajele Serialeo” pe site (scoasă).
- Pagini: Acasă, Serii, Noi și populare, Lista mea, Căutare, Login, Register, Profil cu setări ca Netflix, Notificări.
- Înregistrare fără cod pe email (dezactivat temporar, se configurează mai târziu).

## Seriale și scripturi — CALITATE MAXIMĂ
- Scripturile se scriu DOAR când zice Cristian, cu concentrare maximă. Ești cel mai genial regizor de micro-drame.
- **Primele 3 episoade = intrigă maximă**, să nu te poți desprinde de ecran (sunt plătite cu tokenii de înscriere): Ep1 șoc în primele 3 secunde, Ep2 secret care răstoarnă tot, Ep3 cliffhanger imposibil de lăsat, forțează plata episodului 4. Zero episoade de umplutură.
- **Multă acțiune**, secvențe cu sufletul la gură, răsturnări de situație constante. Nu doar dialog în camere: urmăriri, confruntări, pericole, dezvăluiri șocante, momente pe viață și pe moarte. Fiecare episod cel puțin o răsturnare majoră.
- Structură episod: hook 3 secunde, conflict în fiecare scenă, răsturnare la mijloc, cliffhanger la final. Dialog scurt, tăios, memorabil. Nicio scenă fără miză.
- **Personajele NU sunt fixe.** Fiecare serial are personajele lui, alese pentru poveste. (Elena/Victor/Bianca/Matei sunt doar pentru „Soția întoarsă din morți”.)
- Minimum 30 de episoade per serial, unele mai multe.
- Nu toate serialele sunt dramă — de asta numele e Serialeo, neutru.
- Producție video: vertical 9:16, 60–70s, **pronunție română perfectă 100%**, **ritm de vorbire NORMAL** (nu rapid, nu lent), subtitrări mari cu diacritice, FĂRĂ text de final gen „episodul următor mâine”.
- Cristian plătește tokeni pe alt cont Muse și îl conectează; Muse principal îi dă scripturile exacte episod cu episod să le producă.

## Catalog actual
13 seriale cu postere cinematice; live cu episodul 1: „Soția întoarsă din morți” (scripturi ep1–5 gata în scenarii/). Restul COMING SOON.

## Rămas de făcut
- Domeniul serialeo.com: comanda pregătită la IONOS.de, 0,96 € primul an — Cristian completează datele personale și plata, apoi conectare la Vercel.
- Plăți Stripe pentru monede/VIP (până atunci acordări manuale din admin).
- Episoade noi publicate pe măsură ce se produc; marcate disponibile în DB.
- Aplicație mobilă: PWA acum, Capacitor pentru App Store/Google Play mai târziu.

## Actualizare 2026-12-28
Cele 90 de monede se primesc DOAR după verificarea contului cu codul primit pe email. Verificarea emailului se configurează după (acum e dezactivată în Supabase; la configurare: activare Confirm email + bonusul acordat la confirmare, nu la înscriere).

## Regula absoluta 2026-12-28
NU se lucreaza nimic in local. Totul, absolut totul, doar pe baza de date. Orice functie noua se conecteaza la Supabase din prima si se verifica in baza inainte de raportare.
