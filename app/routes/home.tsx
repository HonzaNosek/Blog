import { Link, useLoaderData } from "react-router";
import type { Route } from "./+types/home";
import { getEditor } from "../auth.server";
import { listPosts } from "../db.server";

export async function loader({ request }: Route.LoaderArgs) {
  const [posts, editor] = await Promise.all([
    listPosts(),
    getEditor(request),
  ]);
  return { posts, isEditor: Boolean(editor) };
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Mezi řádky — blog" },
    {
      name: "description",
      content: "Společný prostor pro příběhy, nápady a každodenní inspiraci.",
    },
  ];
}

export default function Home() {
  const { posts, isEditor } = useLoaderData<typeof loader>();

  return (
    <main className="site-shell">
      <header className="site-header">
        <Link aria-label="Mezi řádky, úvodní stránka" className="brand" to="/">
          <span aria-hidden="true" className="brand-mark">
            m.
          </span>
          <span>mezi řádky</span>
        </Link>

        <nav aria-label="Hlavní navigace" className="main-nav">
          <a href="#clanky">Články</a>
          <a href="#o-blogu">O blogu</a>
        </nav>

        <Link className="header-link" to={isEditor ? "/sprava" : "/prihlaseni"}>
          {isEditor ? "Správa článků" : "Pro autory"}{" "}
          <span aria-hidden="true">↗</span>
        </Link>
      </header>

      <section aria-labelledby="hero-title" className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span aria-hidden="true" className="eyebrow-dot" />
            Malý prostor pro velké myšlenky
          </p>
          <h1 id="hero-title">
            Nápady, které si zaslouží <em>zůstat.</em>
          </h1>
          <p className="hero-description">
            Příběhy, postřehy a inspirace ze života. Pišeme o tom, co nás
            zaujalo — a třeba potěší i tebe.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#clanky">
              Prohlédnout články <span aria-hidden="true">↓</span>
            </a>
            <a className="text-link" href="#o-blogu">
              Poznej náš blog <span aria-hidden="true">→</span>
            </a>
          </div>
          <div className="hero-note">
            <span aria-hidden="true" className="note-line" />
            Jeden blog. Dva autoři. Každý příběh veřejně.
          </div>
        </div>

        <div aria-label="Ilustrace otevřené knihy a zápisků" className="hero-art" role="img">
          <div className="art-sun" />
          <div className="art-orbit art-orbit-one" />
          <div className="art-orbit art-orbit-two" />
          <div className="art-note art-note-back">
            <span className="note-kicker">MYŠLENKA Č. 01</span>
            <span className="note-scribble">Všímat si<br />obyčejných věcí.</span>
            <span className="note-rule" />
          </div>
          <div className="art-book">
            <div className="book-page book-page-left">
              <span className="book-kicker">ZÁPISKY</span>
              <span className="book-title">Začíná to<br />dobrou otázkou.</span>
              <span className="book-lines" />
            </div>
            <div className="book-page book-page-right">
              <span className="book-leaf">✳</span>
              <span className="book-lines book-lines-short" />
              <span className="book-lines" />
            </div>
          </div>
          <div className="art-caption">
            <span className="caption-star" aria-hidden="true">✳</span>
            <span>Prostor pro příběhy</span>
          </div>
          <span aria-hidden="true" className="art-sparkle sparkle-one">✳</span>
          <span aria-hidden="true" className="art-sparkle sparkle-two">✴</span>
        </div>
      </section>

      <div aria-hidden="true" className="ticker">
        <span>číst</span><i>✳</i><span>všímat si</span><i>✳</i><span>zapisovat</span><i>✳</i><span>sdílet</span><i>✳</i>
        <span>číst</span><i>✳</i><span>všímat si</span><i>✳</i><span>zapisovat</span><i>✳</i><span>sdílet</span>
      </div>

      <section aria-labelledby="articles-title" className="articles section-wrap" id="clanky">
        <div className="section-heading">
          <div>
            <p className="section-index">01 / ČTENÍ</p>
            <h2 id="articles-title">Co právě čteme<span>.</span></h2>
          </div>
          <p className="section-aside">
            Všechny články jsou volně k přečtení.
            <br />
            Bez přihlášení, bez bariér.
          </p>
        </div>

        {posts.length > 0 ? (
          <div className="article-grid">
            {posts.map((post) => (
              <article className="article-card" key={post.id}>
                <p className="article-card-meta">
                  {new Intl.DateTimeFormat("cs-CZ", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }).format(new Date(post.createdAt))}
                  <span aria-hidden="true">✳</span>
                  {post.authorName}
                </p>
                <h3>
                  <Link to={`/clanky/${post.slug}`}>{post.title}</Link>
                </h3>
                <p className="article-card-excerpt">{post.excerpt}</p>
                <Link className="text-link" to={`/clanky/${post.slug}`}>
                  Přečíst článek <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div aria-hidden="true" className="empty-icon">
              <span />
              <span />
              <span />
            </div>
            <p className="empty-eyebrow">TADY TO BRZY ZAČNE</p>
            <h3>První příběh už se chystá.</h3>
            <p className="empty-copy">
              Jakmile bude článek připravený, najdeš ho právě tady.
              <br className="desktop-break" /> Zatím se můžeš rozhlédnout po našem malém koutku.
            </p>
            <a className="text-link" href="#o-blogu">
              Více o blogu <span aria-hidden="true">→</span>
            </a>
          </div>
        )}
      </section>

      <section aria-labelledby="about-title" className="about" id="o-blogu">
        <div className="about-inner section-wrap">
          <div className="about-mark" aria-hidden="true">
            <span>m.</span>
            <i>✳</i>
          </div>
          <div className="about-copy">
            <p className="section-index">02 / O BLOGU</p>
            <h2 id="about-title">Jeden prostor.<br />Dva pohledy na svět.</h2>
            <p>
              Mezi řádky je společný blog pro dva autory. Číst může každý;
              psát, upravovat a spravovat články budou jen přihlášení autoři.
            </p>
            <div className="author-access" id="autori">
              <span aria-hidden="true" className="access-icon">✳</span>
              <span>
                <strong>Autorský přístup</strong>
                <small>Vyhrazeno pro dva přihlášené autory</small>
              </span>
              <span className="access-status">SOUKROMÝ PŘÍSTUP</span>
            </div>
          </div>
          <div aria-hidden="true" className="about-decoration">
            <span className="decoration-circle" />
            <span className="decoration-word">piš<br />svůj<br /><em>příběh</em></span>
            <span className="decoration-star">✳</span>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <Link aria-label="Mezi řádky, úvodní stránka" className="brand footer-brand" to="/">
          <span aria-hidden="true" className="brand-mark">m.</span>
          <span>mezi řádky</span>
        </Link>
        <p>Malý prostor pro příběhy, které stojí za to sdílet.</p>
        <span className="footer-copy">© 2026 Mezi řádky</span>
      </footer>
    </main>
  );
}
