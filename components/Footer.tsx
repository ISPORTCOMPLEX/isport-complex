import Link from 'next/link';
import { getSite } from '@/lib/siteSettings';
import { StoreBadge } from '@/components/StoreBadge';
import { mapLinks } from '@/lib/maps';
import { ACTIVE_LOCALES, getLocale } from '@/lib/i18n/server';
import { LOCALE_NAMES } from '@/lib/i18n/config';
import { getT } from '@/lib/i18n/server';
import { msg } from '@/lib/i18n/translate';

const LAD: [string, string][] = [
  ['/rezervacia', msg('Rezervácia')],
  ['/cennik', msg('Cenník a storno')],
  ['/pre-kluby', msg('Pre kluby')],
  ['/ucet', msg('Môj účet')],
];
const KOMPLEX: [string, string][] = [
  ['/aktuality', 'Novinky'],
  ['/bufet-skyboxy', msg('Bufet a skyboxy')],
  ['/ihrisko', msg('Futbalové ihrisko')],
  ['/fitness-wellness', msg('Fitness a wellness')],
  ['/fotky', 'Fotky'],
  ['/videa', msg('Videá')],
  ['/sutaz', msg('Súťaž tímov')],
];

// Päta ako na NHL.com: čierna, všetko na stred – logo, sociálne siete, odkazy, kontakt a právne informácie.
// Chýbajúce údaje (telefón, e-mail, IČO) sa nezobrazujú.
export async function Footer() {
  const tr = await getT();
  const [site, locale] = await Promise.all([getSite(), getLocale()]);
  const c = site.company;
  const { ios, android } = site.apps;
  // blok s aplikáciou len ak je aspoň jeden odkaz do obchodu
  const hours = site.hours.filter((h) => h.time.trim());
  const links = mapLinks(site.hall);
  const social =
    site.social.facebook || site.social.instagram ? (
      <>
        {site.social.facebook ? (
          <a href={site.social.facebook} target="_blank" rel="noopener noreferrer">
            {tr('Facebook')}<span className="sr-only"> {' '}{tr('(otvorí sa v novom okne)')}</span>
          </a>
        ) : null}
        {site.social.instagram ? (
          <a href={site.social.instagram} target="_blank" rel="noopener noreferrer">
            {tr('Instagram')}<span className="sr-only"> {' '}{tr('(otvorí sa v novom okne)')}</span>
          </a>
        ) : null}
      </>
    ) : null;
  const phone = site.phone ? site.phone.replace(/\s/g, '') : '';
  return (
    <footer className="nft">
      <div className="nft__in">
        <Link href="/" className="nft__logo" aria-label={tr('I-SPORT COMPLEX, domov')}>
          <img src="/brand/logo-slogan-na-tmave.svg" alt="" width={140} height={84} />
        </Link>
        {social ? <div className="nft__soc">{social}</div> : null}
        <nav className="nft__nav" aria-label={tr('Stránky webu')}>
          {[...LAD, ...KOMPLEX].map(([h, l]) => (
            <Link key={h} href={h}>
              {tr(l)}
            </Link>
          ))}
          <Link href="/kontakt">{tr('Kontakt')}</Link>
        </nav>
        <p className="nft__ct">
          {site.hall.street}, {site.hall.city}
          {phone ? (
            <>
              {' · '}
              <a href={`tel:${phone}`}>{site.phone}</a>
            </>
          ) : null}
          {site.email ? (
            <>
              {' · '}
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </>
          ) : null}
          {' · '}
          <a href={links.directions} target="_blank" rel="noopener noreferrer">
            {tr('Navigovať')}
            <span className="sr-only"> {tr('(otvorí sa v novom okne)')}</span>
          </a>
        </p>
        {hours.length ? (
          <p className="nft__hrs">
            {hours.map((h, i) => (
              <span key={i}>
                {h.days} {h.time}
              </span>
            ))}
          </p>
        ) : null}
        {ios || android ? (
          <div className="nft__apps">
            {ios ? <StoreBadge kind="ios" href={ios} /> : null}
            {android ? <StoreBadge kind="android" href={android} /> : null}
          </div>
        ) : null}
        <nav className="nft__legal" aria-label={tr('Právne informácie')}>
          <Link href="/obchodne-podmienky">{tr('Obchodné podmienky')}</Link>
          <Link href="/ochrana-osobnych-udajov">{tr('Ochrana osobných údajov')}</Link>
          <Link href="/vyhlasenie-o-pristupnosti">{tr('Prístupnosť')}</Link>
          {ACTIVE_LOCALES.length > 1
            ? ACTIVE_LOCALES.map((l) => (
                <a key={l} href={`?lang=${l}`} hrefLang={l} lang={l} rel="nofollow" aria-current={l === locale ? 'true' : undefined}>
                  {LOCALE_NAMES[l]}
                </a>
              ))
            : null}
        </nav>
        <p className="nft__copy">
          © {new Date().getFullYear()} {c.name}
          {c.street ? `, ${c.street}, ${c.city.replace(/\s*–.*$/, '')}` : ''}
          {c.ico ? ` · ${tr('IČO')} ${c.ico}` : ''}
          {c.dic ? ` · ${tr('DIČ')} ${c.dic}` : ''}. {tr('Všetky práva vyhradené.')}
        </p>
      </div>
    </footer>
  );
}
