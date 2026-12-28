import LegalPage from "../../components/LegalPage";

export const metadata = { title: "Politica de confidențialitate — Serialeo" };

export default function Page() {
  return <LegalPage title="Politica de confidențialitate">
    <p>Această politică explică ce date personale colectează <b>serialeo.com</b>, de ce și ce drepturi ai, conform Regulamentului General privind Protecția Datelor (GDPR).</p>
    <h2>1. Ce date colectăm</h2>
    <ul>
      <li><b>Cont:</b> adresa de email, parola (stocată criptat de furnizorul de autentificare), data creării contului, avatarul ales.</li>
      <li><b>Activitate:</b> monede, episoade deblocate, lista mea, progresul de vizionare (serial, episod, poziție), aprecieri și preferințe de redare/notificări.</li>
      <li><b>Plăți:</b> pachetul cumpărat, suma, data și identificatorii tranzacției. Datele cardului sunt procesate direct de Stripe și nu ajung la noi.</li>
      <li><b>Tehnice:</b> adresă IP, tip de dispozitiv/browser și jurnale de securitate, prin furnizorii noștri de hosting.</li>
    </ul>
    <h2>2. De ce le folosim</h2>
    <ul>
      <li>Crearea și securizarea contului, verificarea emailului și resetarea parolei (executarea contractului).</li>
      <li>Livrarea episoadelor, a monedelor și a abonamentului VIP, inclusiv continuarea vizionării de unde ai rămas (executarea contractului).</li>
      <li>Procesarea plăților, prevenirea fraudei și obligațiile contabile/fiscale (obligație legală și interes legitim).</li>
      <li>Notificări despre episoade noi sau oferte, doar dacă le-ai activat (consimțământ, revocabil oricând din profil).</li>
    </ul>
    <h2>3. Cui le transmitem</h2>
    <p>Folosim furnizori care procesează date în numele nostru: Supabase (bază de date și autentificare), Vercel (hosting), Stripe (plăți), Mailbux (email) și Cloudflare (DNS/securitate). Nu vindem datele tale personale. Datele pot fi transmise autorităților doar dacă legea o cere.</p>
    <h2>4. Cât timp le păstrăm</h2>
    <p>Datele contului se păstrează cât timp contul este activ. După ștergerea contului, le ștergem sau le anonimizăm, cu excepția datelor pe care trebuie să le păstrăm legal (de exemplu documente contabile, de regulă 5 ani).</p>
    <h2>5. Cookie-uri</h2>
    <p>Folosim doar stocare strict necesară pentru autentificare și funcționarea platformei (sesiunea contului). Nu folosim cookie-uri de publicitate sau de urmărire între site-uri.</p>
    <h2>6. Drepturile tale</h2>
    <p>Ai dreptul de acces, rectificare, ștergere, restricționare, portabilitate și opoziție, precum și dreptul de a-ți retrage consimțământul. Scrie-ne la <a href="mailto:contact@serialeo.com">contact@serialeo.com</a> și răspundem în cel mult 30 de zile. Poți depune o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP).</p>
    <h2>7. Securitate și minori</h2>
    <p>Aplicăm măsuri tehnice și organizatorice rezonabile (conexiuni criptate, acces controlat, reguli de acces în baza de date). Platforma nu este destinată copiilor sub 16 ani.</p>
    <h2>8. Modificări și contact</h2>
    <p>Actualizările importante vor fi anunțate pe platformă sau pe email. Contact pentru protecția datelor: <a href="mailto:contact@serialeo.com">contact@serialeo.com</a>.</p>
  </LegalPage>;
}
