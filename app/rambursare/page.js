import LegalPage from "../../components/LegalPage";

export const metadata = { title: "Politica de rambursare — Serialeo" };

export default function Page() {
  return <LegalPage title="Politica de rambursare">
    <p>Monedele și abonamentul VIP de pe <b>serialeo.com</b> sunt conținut și servicii digitale livrate imediat după plată.</p>
    <h2>1. Regula generală</h2>
    <p>Prin finalizarea plății ceri livrarea imediată a conținutului digital și ești de acord că, după începerea accesului (creditarea monedelor sau activarea VIP), dreptul de retragere de 14 zile nu se mai aplică pentru acea achiziție, conform legislației privind conținutul digital. De aceea, în principiu, achizițiile nu se rambursează după livrare.</p>
    <h2>2. Când rambursăm</h2>
    <ul>
      <li><b>Plată dublă</b> pentru același pachet, din eroare.</li>
      <li><b>Monedele sau VIP-ul nu au fost creditate</b> în cont din cauza unei erori tehnice și nu putem remedia rapid.</li>
      <li><b>Tranzacție neautorizată</b> confirmată de banca ta sau de Stripe.</li>
      <li><b>Eroare de preț</b> evidentă la checkout, diferită de prețul afișat.</li>
    </ul>
    <h2>3. Când nu rambursăm</h2>
    <ul>
      <li>Monede deja cheltuite pe episoade deblocate sau vizionate.</li>
      <li>Reblocarea voluntară a unui episod (monedele nu se returnează).</li>
      <li>Perioada VIP deja consumată; anularea oprește doar reînnoirea viitoare.</li>
      <li>Nemulțumirea față de poveste sau de catalog, dacă serviciul a funcționat.</li>
      <li>Cont suspendat pentru fraudă, abuz sau încălcarea <a href="/termeni">Termenilor și condițiilor</a>.</li>
    </ul>
    <h2>4. Anularea abonamentului VIP</h2>
    <p>Poți anula reînnoirea automată oricând. Accesul VIP rămâne activ până la sfârșitul perioadei deja plătite și nu se rambursează proporțional perioada rămasă, cu excepția cazurilor de la punctul 2.</p>
    <h2>5. Cum ceri o rambursare</h2>
    <p>Scrie la <a href="mailto:contact@serialeo.com">contact@serialeo.com</a> în cel mult 14 zile de la plată, cu emailul contului, data plății și motivul. Verificăm în Stripe și în baza de date și răspundem în cel mult 5 zile lucrătoare. Rambursarea aprobată se face pe același card, prin Stripe, de regulă în 5–10 zile lucrătoare, în funcție de bancă. Monedele sau VIP-ul aferent rambursării se retrag din cont.</p>
    <h2>6. Chargeback</h2>
    <p>Te rugăm să ne contactezi înainte de a contesta plata la bancă; rezolvăm mai repede direct. Contestările abuzive pot duce la suspendarea contului.</p>
  </LegalPage>;
}
