import Link from "next/link";
import { series } from "../lib/data";

export default function Home() {
  const hero = series[0];
  return (
    <main>
      <section className="billboard" style={{ backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.88) 30%, rgba(0,0,0,.15)), linear-gradient(0deg, #141414, transparent 45%), url(${hero.poster})` }}>
        <header className="nfHeader">
          <div className="nfLeft">
            <div className="logo">DRAMORA</div>
            <nav>
              <Link href="/" className="active">Acasă</Link>
              <Link href="#serii">Serii</Link>
              <Link href="#top">Noi și populare</Link>
              <Link href="#preturi">Monede</Link>
            </nav>
          </div>
          <div className="nfRight">
            <span>🔍</span><span>🔔</span>
            <div className="avatar">C</div>
          </div>
        </header>
        <div className="billboardInfo">
          <div className="original">D R A M O R A &nbsp; O R I G I N A L</div>
          <h1>SOȚIA ÎNTOARSĂ<br />DIN MORȚI</h1>
          <div className="badges">
            <span className="match">98% pentru tine</span><span>2026</span>
            <span className="box">16+</span><span>30 episoade</span><span className="box">HD</span>
          </div>
          <p>{hero.synopsis}</p>
          <div className="billboardBtns">
            <Link href={`/serie/${hero.id}`} className="btnWhite">▶ Redă</Link>
            <Link href={`/serie/${hero.id}`} className="btnGray">ⓘ Mai multe informații</Link>
          </div>
        </div>
      </section>

      <section className="row" id="top">
        <h2>Top 10 azi în România</h2>
        <div className="topRow">
          {series.concat(series[0]).slice(0, 4).map((s, i) => (
            <Link key={i} href={s.comingSoon ? "/" : `/serie/${s.id}`} className="topItem">
              <span className="topNum">{i + 1}</span>
              <img src={s.poster} alt={s.title} />
            </Link>
          ))}
        </div>
      </section>

      <section className="row" id="serii">
        <h2>Drame de răzbunare</h2>
        <div className="thumbRow">
          {series.map((s) => (
            <Link key={s.id} href={s.comingSoon ? "/" : `/serie/${s.id}`} className="thumb" style={{ backgroundImage: `linear-gradient(0deg, rgba(0,0,0,.8), transparent), url(${s.poster})` }}>
              <span>{s.title}</span>
              <small>{s.genre} · {s.totalEpisodes} episoade{s.comingSoon ? " · În curând" : ""}</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="row">
        <h2>Continuă vizionarea</h2>
        <Link href={`/serie/${hero.id}`} className="continueCard">
          <div className="continueThumb" style={{ backgroundImage: `url(${hero.poster})` }}>
            <span className="playCircle">▶</span>
          </div>
          <div className="progress"><div style={{ width: "38%" }} /></div>
          <p>Ep. 1 „Nunta” · mai ai 41 sec</p>
        </Link>
      </section>

      <section className="block" id="preturi">
        <h2>Monede Dramora</h2>
        <p>Primele 3 episoade din fiecare serie sunt gratuite. Restul se deblochează cu monede — 30 de monede per episod.</p>
        <div className="pricing">
          <div className="price"><div className="big">300 🪙</div><div className="sub">10 episoade · 19,99 lei</div><button className="btn">Cumpără</button></div>
          <div className="price featured"><div className="big">900 🪙</div><div className="sub">30 episoade · 44,99 lei</div><button className="btn">Cumpără</button></div>
          <div className="price"><div className="big">VIP</div><div className="sub">Totul nelimitat · 39,99 lei/lună</div><button className="btn">Abonează-te</button></div>
        </div>
      </section>

      <footer>Dramora © 2026 · Mini-serii verticale în română · Personaje fictive, generate cu AI și etichetate ca atare.</footer>
    </main>
  );
}
