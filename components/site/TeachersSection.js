import Link from 'next/link';
import { ArrowIcon } from './Icons';
import { imgProps } from '@/lib/images';
import { langPath, pick, SITE_COPY } from '@/lib/i18n';

// "For teachers", right after the client logos: a line, three pieces of work
// chosen in the admin (Site Content → Teachers section) and the way to the
// packages.
export default function TeachersSection({ settings, works, lang }) {
  const alt = SITE_COPY[lang].workAlt;
  return (
    <section className="sec" id="teachers" style={{ paddingTop: 0 }}>
      <div className="wrap tch">
        <div className="tch-txt rv">
          <h2 className="d">{pick(settings.teachersHeading, lang)}</h2>
          <p className="lead">{pick(settings.teachersText, lang)}</p>
          <Link className="btn btn-fg" href={langPath(lang, '/price#packages')} data-track="teachers:packages">
            <span>{pick(settings.teachersButton, lang)}</span>
            <ArrowIcon />
          </Link>
        </div>
        {works.length ? (
          <div className="tch-works">
            {works.map((w, i) => (
              <Link key={w.id} className="tch-w rv" style={{ '--d': `${0.06 + i * 0.07}s` }} href={langPath(lang, w.href)}>
                <img {...imgProps(w.image, '(max-width:560px) 45vw, (max-width:900px) 31vw, 260px')} alt={alt(w)} loading="lazy" decoding="async" draggable={false} />
                {w.client ? <span className="pill" dir="auto">{w.client}</span> : null}
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
