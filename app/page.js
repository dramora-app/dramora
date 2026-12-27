import Link from "next/link";
import { series } from "../lib/data";

export default function Home() {
  return (
    <main>
      <header>
        <div className="logo">DRAM<span>ORA</span></div>
        <nav>
          <Link href="/">Serii</Link>
          <Link href="#preturi">Monede</Link>
          <Link href="#creatori">Creatori</Link>
        </nav>
        <div className="coins">🪙 100</div>
      </header>

      <div className="hero">
        <h1>Mini-serii de <em>dramă maximă</em>, în română.</h1>
        <p>Episoade de 60 de secunde. Răsturnări de situație la fiecare pas. Nu te mai poți desprinde de ecran.</p>
      </div>

      <div className="grid">
        {series.map((s) => (
          <Link key={s.id} href={s.comingSoon ? "/" : `/serie/${s.id}`} className="card">
            <img src={s.poster} alt={s.title} />
            <div className="body">
              <div className="genre">{s.genre}</div>
              <h3>{s.title}</h3>
              <p className="syn">{s.synopsis}</p>
              <div className="meta">
                <span>{s.totalEpisodes} episoade</span>
                <span>{s.comingSoon ? "În curând" : `▶ ${s.views}`}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <section className="block" id="preturi">
        <h2>Monede Dramora</h2>
        <p>Primele 3 episoade din fiecare serie sunt gratuite. Restul se deblochează cu monede — 30 de monede per episod.</p>
        <div className="pricing">
          <div className="price"><div className="big">300 🪙</div><div className="sub">10 episoade · 19,99 lei</div><button className="btn">Cumpără</button></div>
          <div className="price"><div className="big">900 🪙</div><div className="sub">30 episoade · 44,99 lei</div><button className="btn">Cumpără</button></div>
          <div className="price"><div className="big">VIP</div><div className="sub">Totul nelimitat · 39,99 lei/lună</div><button className="btn">Abonează-te</button></div>
        </div>
      </section>

      <section className="block" id="creatori">
        <h2>Ești creator?</h2>
        <p>Publică-ți mini-seria pe Dramora și câștigă din fiecare episod deblocat. Primești 70% din venituri, plată lunară, fără costuri de listare.</p>
        <p style={{ marginTop: 16 }}><button className="btn ghost">Înscrie-te ca creator</button></p>
      </section>

      <footer>Dramora © 2026 · Mini-serii verticale în română · Toate personajele sunt fictive, generate cu AI și etichetate ca atare.</footer>
    </main>
  );
}
