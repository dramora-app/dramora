import Link from "next/link";
import { series } from "../lib/data";

export default function Home() {
  const hero = series[0];
  return (
    <main className="v3">
      <header className="v3Header">
        <div className="v3Brand">
          <div className="v3Mark">D</div>
          <div className="v3Wordmark">DRAMORA</div>
        </div>
        <div className="v3Search">🔍&nbsp; Caută o serie…</div>
        <nav className="v3Nav">
          <Link href="#popular" className="active">Popular</Link>
          <Link href="#popular">Nou</Link>
          <Link href="#popular">Clasament</Link>
          <Link href="#preturi">Monede</Link>
        </nav>
        <div className="v3Vip">👑 VIP</div>
      </header>

      <div className="v3Tabs">
        <span className="active">POPULAR</span>
        <span>NOU</span>
        <span>CLASAMENT</span>
      </div>

      <section className="v3Hero">
        <img src={hero.banner || hero.poster} alt={hero.title} />
        <div className="v3HeroText">
          <div className="v3Kicker">SERIE ORIGINALĂ · DRAMĂ</div>
          <h1>Soția întoarsă <em>din morți</em></h1>
          <p>{hero.synopsis}</p>
          <div className="v3HeroBtns">
            <Link href={`/serie/${hero.id}`} className="v3BtnPrimary">▶ Redă episodul 1</Link>
            <Link href={`/serie/${hero.id}`} className="v3BtnGhost">＋ Lista mea</Link>
            <span className="v3Meta">30 episoade · 16+</span>
          </div>
        </div>
      </section>

      <section className="v3Section">
        <h2>Continuă vizionarea</h2>
        <Link href={`/serie/${hero.id}`} className="v3Continue">
          <img src={hero.poster} alt="" />
          <div className="v3ContinueInfo">
            <div className="v3ContinueTitle">{hero.title}</div>
            <div className="v3Muted">Episodul 1 · Nunta · mai ai 41 de secunde</div>
            <div className="v3Progress"><div style={{ width: "38%" }} /></div>
          </div>
          <div className="v3Play">▶</div>
        </Link>
      </section>

      <section className="v3Section" id="popular">
        <h2>POPULAR</h2>
        <div className="v3Grid">
          {series.map((s) => (
            <Link key={s.id} href={s.comingSoon ? "/" : `/serie/${s.id}`} className="v3Card">
              <img src={s.poster} alt={s.title} />
              <div className="v3CardTitle">{s.title}</div>
              <div className="v3Muted">{s.genre} · {s.comingSoon ? "În curând" : `▶ ${s.views}`}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="v3Section" id="preturi">
        <h2>Monede Dramora</h2>
        <p className="v3Muted">Primele 3 episoade din fiecare serie sunt gratuite. Restul se deblochează cu monede — 30 de monede per episod.</p>
        <div className="v3Pricing">
          <div className="v3Price"><div className="v3Big">300 🪙</div><div className="v3Muted">10 episoade · 19,99 lei</div><button className="v3BtnPrimary">Cumpără</button></div>
          <div className="v3Price featured"><div className="v3Big">900 🪙</div><div className="v3Muted">30 episoade · 44,99 lei</div><button className="v3BtnPrimary">Cumpără</button></div>
          <div className="v3Price"><div className="v3Big">👑 VIP</div><div className="v3Muted">Totul nelimitat · 39,99 lei/lună</div><button className="v3BtnPrimary">Abonează-te</button></div>
        </div>
      </section>

      <footer className="v3Footer">Dramora © 2026 · Mini-serii verticale în română · Personaje fictive, generate cu AI și etichetate ca atare.</footer>

      <nav className="v3BottomNav">
        <Link href="/" className="active"><span>⌂</span>Acasă</Link>
        <Link href="#popular"><span>▶</span>Pentru tine</Link>
        <Link href="#popular"><span>🔖</span>Lista mea</Link>
        <Link href="#preturi"><span>🪙</span>Monede</Link>
        <Link href="/"><span>👤</span>Profil</Link>
      </nav>
    </main>
  );
}
