import LegalPage from "../../components/LegalPage";

export const metadata = { title: "Termeni și condiții — Serialeo" };

export default function Page() {
  return <LegalPage title="Termeni și condiții">
    <p>Bine ai venit pe <b>serialeo.com</b> („Serialeo”, „platforma”). Prin crearea unui cont sau folosirea platformei accepți acești Termeni și condiții, <a href="/confidentialitate">Politica de confidențialitate</a> și <a href="/rambursare">Politica de rambursare</a>. Dacă nu ești de acord, nu folosi platforma.</p>
    <h2>1. Serviciul</h2>
    <p>Serialeo oferă acces online la mini-serii verticale (episoade scurte), trailere și conținut asociat. Unele episoade sunt gratuite sau deblocabile cu monede, altele sunt disponibile cu abonament VIP. Catalogul, episoadele disponibile și funcțiile se pot schimba în timp.</p>
    <p>Conținutul poate fi creat sau asistat cu inteligență artificială. Personajele și poveștile sunt ficțiune, cu excepția cazurilor în care se precizează altfel.</p>
    <h2>2. Contul tău</h2>
    <ul>
      <li>Trebuie să ai cel puțin 16 ani pentru a crea un cont. Dacă ai între 16 și 18 ani, folosești platforma cu acordul părintelui sau tutorelui.</li>
      <li>Furnizezi o adresă de email validă și îți verifici contul cu codul primit pe email.</li>
      <li>Ești responsabil pentru parola ta și pentru activitatea din cont. Anunță-ne imediat la contact@serialeo.com dacă suspectezi un acces neautorizat.</li>
      <li>Un cont este personal. Nu îl vinde, nu îl închiria și nu îl partaja pentru a ocoli plata.</li>
    </ul>
    <h2>3. Monede, VIP și prețuri</h2>
    <ul>
      <li>La verificarea emailului primești 90 de monede bonus, o singură dată, suficient pentru 3 episoade la un serial la alegere (30 de monede/episod, dacă nu se afișează alt preț).</li>
      <li>Pachetele curente: 300 monede – 19,99 lei; 900 monede – 44,99 lei; VIP nelimitat – 39,99 lei/lună. Prețurile afișate la checkout sunt cele finale, în lei (RON).</li>
      <li>Monedele sunt un credit virtual în platformă: nu au valoare în bani, nu pot fi transferate, vândute sau preschimbate în numerar și nu expiră cât timp contul este activ.</li>
      <li>Deblocarea unui episod consumă monedele afișate și îți dă acces la acel episod în contul tău. Reblocarea voluntară a unui episod nu returnează monedele; o nouă deblocare poate consuma din nou monede.</li>
      <li>VIP îți dă acces nelimitat la episoadele disponibile pe durata abonamentului, fără consum de monede.</li>
    </ul>
    <h2>4. Plăți și abonament</h2>
    <p>Plățile sunt procesate securizat de Stripe. Serialeo nu îți vede și nu îți stochează datele cardului. Abonamentul VIP se reînnoiește automat lunar, la prețul afișat, până la anulare. Poți anula oricând; accesul VIP rămâne activ până la sfârșitul perioadei deja plătite. Dacă plata de reînnoire eșuează, accesul VIP poate fi suspendat până la reușita plății.</p>
    <h2>5. Dreptul de retragere și rambursări</h2>
    <p>Conținutul digital se livrează imediat după plată, cu acordul tău expres. Prin finalizarea plății și începerea accesului la conținutul digital, îți pierzi dreptul de retragere de 14 zile pentru acel conținut, conform legislației privind conținutul digital. Detaliile și excepțiile (plată dublă, eroare tehnică, monede necreditate) sunt în <a href="/rambursare">Politica de rambursare</a>.</p>
    <h2>6. Folosire acceptabilă</h2>
    <p>Nu ai voie să: copiezi, descarci, redistribui sau revinzi episoadele; ocolești paywall-ul sau măsurile tehnice; folosești boți sau scraping; încerci să accesezi conturi sau date care nu îți aparțin; perturbi platforma; folosești platforma ilegal. Putem suspenda sau închide conturi care încalcă acești termeni, fără returnarea monedelor nefolosite în caz de fraudă sau abuz.</p>
    <h2>7. Proprietate intelectuală</h2>
    <p>Serialele, episoadele, posterele, logo-ul și textele de pe platformă aparțin Serialeo sau licențiatorilor săi. Primești doar un drept personal, neexclusiv și netransferabil de vizionare în platformă.</p>
    <h2>8. Disponibilitate și răspundere</h2>
    <p>Ne străduim ca platforma să funcționeze continuu, dar pot exista întreruperi, mentenanță sau erori. În măsura permisă de lege, răspunderea noastră este limitată la suma plătită de tine în ultimele 3 luni. Nimic din acești termeni nu limitează drepturile tale legale de consumator.</p>
    <h2>9. Modificări</h2>
    <p>Putem actualiza acești termeni. Modificările importante vor fi anunțate pe platformă sau pe email. Continuarea folosirii după intrare în vigoare înseamnă acceptarea lor.</p>
    <h2>10. Legea aplicabilă și contact</h2>
    <p>Acești termeni sunt guvernați de legea română. Pentru întrebări sau reclamații: <a href="mailto:contact@serialeo.com">contact@serialeo.com</a>. Te poți adresa și Autorității Naționale pentru Protecția Consumatorilor (ANPC) sau platformei europene de soluționare online a litigiilor (SOL).</p>
  </LegalPage>;
}
