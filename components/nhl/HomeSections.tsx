import Link from 'next/link';
import type { ReactNode } from 'react';
import { CloudImage } from '@/components/CloudImage';
import { CoverImg } from '@/components/articles/ArticleCard';
import { fmtDuration, fmtShortDate, videoPoster, type ArticleCard, type VideoItem } from '@/lib/articles/queries';
import type { SocialCount } from '@/lib/articles/social';
import type { WebPhoto } from '@/lib/media';
import { getT } from '@/lib/i18n/server';

// Úvodná stránka v štýle NHL.com: biely stĺpec obsahu, sekcie s nadpisom „Názov ›“ oddelené tenkou čiarou.

const Chev = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="nx__chev">
    <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" />
  </svg>
);

// ikona článku (tri čiary) v rohu fotky ako na NHL.com
const ArtIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="nx__art">
    <path d="M4 6h16M4 12h16M4 18h10" stroke="#fff" strokeWidth="2" />
  </svg>
);

const Play = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true" className="nx__play">
    <circle cx="12" cy="12" r="11" fill="rgba(0,0,0,.25)" stroke="#fff" strokeWidth="1.6" />
    <path d="M10 8l6 4-6 4z" fill="#fff" />
  </svg>
);

export function SecHead({ title, href, id }: { title: string; href?: string; id?: string }) {
  return (
    <h2 className="nx__h" id={id}>
      {href ? (
        <Link href={href}>
          {title}
          <Chev />
        </Link>
      ) : (
        title
      )}
    </h2>
  );
}

// komentáre · páči sa · nepáči sa – malé sivé, nenápadné
export async function Soc({ c }: { c?: SocialCount }) {
  const t = await getT();
  if (!c) return null;
  return (
    <span className="nx__soc" aria-label={t('{c} komentárov, {l} páči sa, {d} nepáči sa', { c: c.comments, l: c.likes, d: c.dislikes })}>
      <span aria-hidden="true">
        <svg width="12" height="12" viewBox="0 0 24 24">
          <path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        {c.comments}
      </span>
      <span aria-hidden="true">
        <svg width="12" height="12" viewBox="0 0 24 24">
          <path d="M7 11v9H4v-9zm0 0 4-7c1.5 0 2.5 1 2.2 2.6L12.6 10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        {c.likes}
      </span>
      <span aria-hidden="true">
        <svg width="12" height="12" viewBox="0 0 24 24" className="nx__down">
          <path d="M7 11v9H4v-9zm0 0 4-7c1.5 0 2.5 1 2.2 2.6L12.6 10H19a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        {c.dislikes}
      </span>
    </span>
  );
}

// 1) Hlavný článok, pod ním tri karty, vedľa „Hlavné správy“ (ako „Top Stories“).
export async function Lead({ items, counts }: { items: ArticleCard[]; counts: Record<string, SocialCount> }) {
  const t = await getT();
  const [lead, ...rest] = items;
  if (!lead) return null;
  const cards = rest.length >= 3 ? rest.slice(0, 3) : [];
  const list = (rest.length >= 3 ? rest.slice(3, 11) : rest).slice(0, 8);
  return (
    <section className="nl" aria-label={t('Hlavné správy')}>
      <div className="nl__main">
        <Link href={`/aktuality/${lead.slug}`} className="nl__hero">
          <CoverImg a={lead} ratio="16:9" sizes="(max-width: 760px) 100vw, 680px" className="nl__img" priority />
          <span className="nl__tx">
            <span className="nl__t">{lead.title}</span>
            {lead.perex ? <span className="nl__p">{lead.perex}</span> : null}
            <Soc c={counts[lead.id]} />
          </span>
        </Link>
        {cards.length ? (
          <ul className="nl__cards">
            {cards.map((a) => (
              <li key={a.id}>
                <Link href={`/aktuality/${a.slug}`} className="nl__card">
                  <span className="nl__cim">
                    <CoverImg a={a} ratio="16:9" sizes="(max-width: 760px) 40vw, 220px" className="nl__img" />
                    <ArtIcon />
                  </span>
                  <span className="nl__cb">
                    <span className="nl__ct">{a.title}</span>
                    <Soc c={counts[a.id]} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {list.length ? (
        <aside className="nl__top" aria-labelledby="nl-top">
          <h2 id="nl-top">{t('Hlavné správy')}</h2>
          <ul>
            {list.map((a) => (
              <li key={a.id}>
                <Link href={`/aktuality/${a.slug}`}>{a.title}</Link>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </section>
  );
}

function VideoThumb({ v, label }: { v: VideoItem; label?: ReactNode }) {
  return (
    <span className="nx__ph nx__ph--v">
      {v.kind === 'upload' ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={videoPoster(v.video)} alt="" width={v.video.width} height={v.video.height} loading="lazy" decoding="async" />
      ) : (
        <span className="nx__yt" aria-hidden="true" />
      )}
      {label}
      <Play />
      {v.kind === 'upload' && v.video.duration ? <em className="nx__dur">{fmtDuration(v.video.duration)}</em> : null}
    </span>
  );
}

// 2) Videá ako „Must Watch“: štyri videá s ikonou prehrať a dĺžkou.
export async function Videos({ items }: { items: VideoItem[] }) {
  const t = await getT();
  if (!items.length) return null;
  return (
    <section className="nx" aria-labelledby="nx-vid">
      <SecHead title={t('Videá')} href="/videa" id="nx-vid" />
      <ul className="nx__g4">
        {items.slice(0, 4).map((v) => (
          <li key={v.key}>
            <Link href={`/aktuality/${v.slug}`} className="nx__vc">
              <VideoThumb v={v} />
              <span className="nx__vt">{v.caption || v.title}</span>
              <time dateTime={v.date.toISOString()}>{fmtShortDate(v.date, t)}</time>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// 3) Čierny pás ako „Watch every NHL game!“ – sezónny prenájom pre kluby.
export async function ClubPromo({ photo }: { photo: WebPhoto | null }) {
  const t = await getT();
  return (
    <section className="nx" aria-labelledby="nx-club">
      <div className={`np${photo ? '' : ' np--solo'}`}>
        {photo ? (
          <span className="np__ph">
            <CloudImage photo={{ ...photo, alt: '' }} sizes="(max-width: 760px) 100vw, 450px" />
          </span>
        ) : null}
        <div className="np__tx">
          <h2 id="nx-club">{t('Ľad pre klub na celú sezónu')}</h2>
          <p>{t('Pevné hodiny každý týždeň, jedna zmluva a mesačná faktúra. Pošlite dopyt a ozveme sa s návrhom rozpisu.')}</p>
          <Link href="/pre-kluby" className="nx__ob">
            {t('Poslať dopyt')}
          </Link>
        </div>
      </div>
    </section>
  );
}

// 4) Zaujímavosti ako „Spotlight“: vysoké fotky s nadpisom a dátumom.
export async function Spotlight({ items }: { items: ArticleCard[] }) {
  const t = await getT();
  if (items.length < 3) return null;
  return (
    <section className="nx" aria-labelledby="nx-sp">
      <SecHead title={t('Zaujímavosti')} href="/aktuality" id="nx-sp" />
      <ul className="nsp">
        {items.slice(0, 6).map((a) => (
          <li key={a.id}>
            <Link href={`/aktuality/${a.slug}`} className="nsp__c">
              <CoverImg a={a} ratio="3:4" sizes="(max-width: 760px) 50vw, 240px" className="nsp__img" />
              <ArtIcon />
              <span className="nsp__tx">
                <span className="nsp__t">{a.title}</span>
                <time dateTime={a.date.toISOString()}>{fmtShortDate(a.date, t)}</time>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export type NumCol = { photo: WebPhoto | null; kicker: string; title: string; sub: string; big: string; unit: string; rows: { a: string; b: string; href?: string }[]; href: string };

// 5) Ľad v číslach ako „League Leaders“: veľké číslo vpravo, prvý riadok modrý.
export async function Numbers({ cols }: { cols: NumCol[] }) {
  const t = await getT();
  if (!cols.length) return null;
  return (
    <section className="nx" aria-labelledby="nx-num">
      <SecHead title={t('Ľad v číslach')} href="/cennik" id="nx-num" />
      <div className="nn">
        {cols.map((c) => (
          <div key={c.kicker} className="nn__c">
            <div className="nn__h">
              {c.photo ? (
                <span className="nn__av">
                  <CloudImage photo={{ ...c.photo, alt: '' }} sizes="48px" />
                </span>
              ) : null}
              <div className="nn__w">
                <Link href={c.href} className="nn__k">
                  {c.kicker}
                </Link>
                <b>{c.title}</b>
                <small>{c.sub}</small>
              </div>
              <div className="nn__n">
                <b>{c.big}</b>
                <small>{c.unit}</small>
              </div>
            </div>
            <ol className="nn__l">
              {c.rows.map((r, i) => (
                <li key={i} className={i === 0 ? 'is-top' : undefined}>
                  {r.href ? (
                    <Link href={r.href}>
                      <span>{r.a}</span>
                      <b>{r.b}</b>
                    </Link>
                  ) : (
                    <>
                      <span>{r.a}</span>
                      <b>{r.b}</b>
                    </>
                  )}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}

// 6) Ďalšie videá ako „Got 5 Minutes? Get the Game“ – biela tabuľka s nápisom na fotke.
export async function Recaps({ items }: { items: VideoItem[] }) {
  const t = await getT();
  if (items.length < 2) return null;
  return (
    <section className="nx" aria-labelledby="nx-rc">
      <SecHead title={t('Pozri si to za pár minút')} id="nx-rc" />
      <ul className="nx__g4">
        {items.slice(0, 4).map((v) => (
          <li key={v.key}>
            <Link href={`/aktuality/${v.slug}`} className="nx__vc">
              <VideoThumb
                v={v}
                label={
                  <span className="nx__lb" aria-hidden="true">
                    <b>{t('VIDEO')}</b>
                    <small>{fmtShortDate(v.date, t)}</small>
                  </span>
                }
              />
              <span className="nx__vt">{v.caption || v.title}</span>
              <time dateTime={v.date.toISOString()}>{fmtShortDate(v.date, t)}</time>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export type GalleryCard = { href: string; title: string; count: number; photo: WebPhoto };

// 7) Fotogalérie ako „Video Editors' Picks“ + vpravo box s 3D prehliadkou areálu.
export async function Galleries({ items }: { items: GalleryCard[] }) {
  const t = await getT();
  return (
    <section className="nx" aria-labelledby="nx-gal">
      <div className="nx__side">
        <div>
          <SecHead title={t('Fotogalérie')} href="/fotky" id="nx-gal" />
          {items.length ? (
            <ul className="nx__g3">
              {items.slice(0, 3).map((g) => (
                <li key={g.href}>
                  <Link href={g.href} className="nx__vc">
                    <span className="nx__ph">
                      <CloudImage photo={{ ...g.photo, alt: '' }} sizes="(max-width: 760px) 50vw, 220px" />
                      <em className="nx__dur">{t.n(g.count, '{n} fotka|{n} fotky|{n} fotiek')}</em>
                    </span>
                    <span className="nx__vt nx__vt--b">{g.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="nx__empty">{t('Fotky z haly pripravujeme.')}</p>
          )}
        </div>
        <aside className="nx__box">
          <div className="nx__dk">
            <b>{t('Prejdi si areál v 3D')}</b>
            <span>{t('Ľad, skyboxy, bufet aj ihrisko. Model sa načíta až po kliknutí.')}</span>
            <a href="#komplex" className="nx__wb">
              {t('Spustiť prehliadku')}
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}

export type ListCol = { title: string; href: string; items: ArticleCard[] };

// 8) Tri stĺpce článkov ako „Analysis / Fantasy / Obsah v slovenčine“.
export async function ThreeLists({ cols }: { cols: ListCol[] }) {
  const t = await getT();
  const show = cols.filter((c) => c.items.length);
  if (!show.length) return null;
  return (
    <section className="nx">
      <div className="nx__g3 nx__g3--lists">
        {show.map((c) => (
          <div key={c.href}>
            <SecHead title={c.title} href={c.href} />
            <ul className="nls">
              {c.items.map((a) => (
                <li key={a.id}>
                  <Link href={`/aktuality/${a.slug}`}>
                    <span className="nls__im">
                      <CoverImg a={a} ratio="1:1" sizes="66px" />
                    </span>
                    <span>
                      <span className="nls__t">{a.title}</span>
                      <time dateTime={a.date.toISOString()}>{fmtShortDate(a.date, t)}</time>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export type ArealCard = { href: string; title: string; where: string; photo: WebPhoto };

// 9) Areál ako „Top Goals & Saves“ (mriežka 3 × 2) + čierny box s prehliadkou ako „NHL EDGE“.
export async function Areal({ items, pano, boxPhoto }: { items: ArealCard[]; pano: boolean; boxPhoto: WebPhoto | null }) {
  const t = await getT();
  return (
    <section className="nx" aria-labelledby="nx-ar">
      <div className="nx__side">
        <div>
          <SecHead title={t('Areál')} id="nx-ar" />
          {items.length ? (
            <ul className="nx__g3 nx__g3--rows">
              {items.slice(0, 6).map((a) => (
                <li key={a.title}>
                  <Link href={a.href} className="nx__vc">
                    <span className="nx__ph">
                      <CloudImage photo={{ ...a.photo, alt: '' }} sizes="(max-width: 760px) 50vw, 220px" />
                    </span>
                    <span className="nx__vt nx__vt--b">{a.title}</span>
                    <span className="nx__when">{a.where}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="nx__links">
              <li><Link href="/ladova-plocha">{t('Ľadová plocha')}</Link></li>
              <li><Link href="/bufet-skyboxy">{t('Bufet a skyboxy')}</Link></li>
              <li><Link href="/ihrisko">{t('Futbalové ihrisko')}</Link></li>
              <li><Link href="/fitness-wellness">{t('Fitness a wellness')}</Link></li>
            </ul>
          )}
        </div>
        <aside>
          <h2 className="nx__h">{t('Prehliadka areálu')}</h2>
          <div className="ne">
            {boxPhoto ? (
              <span className="ne__ph">
                <CloudImage photo={{ ...boxPhoto, alt: '' }} sizes="330px" />
                {pano ? <span className="ne__k">360°</span> : null}
              </span>
            ) : null}
            <div className="ne__tx">
              <b>{t('Pozri si halu skôr, než prídeš')}</b>
              <p>{pano ? t('Prehliadka 360° ukáže ľad, šatne aj skyboxy. 3D model areálu sa načíta až po kliknutí.') : t('3D model areálu ukáže, čo je kde. Načíta sa až po kliknutí.')}</p>
              <div className="ne__b">
                {pano ? (
                  <Link href="/prehliadka" className="nx__ob">
                    {t('Prehliadka 360°')}
                  </Link>
                ) : null}
                <a href="#komplex" className="nx__ob">
                  {t('Model v 3D')}
                </a>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
