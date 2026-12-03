import Link from 'next/link';
import { BottomNav } from '@/components/nav/BottomNav';
import { InstallPrompt } from '@/components/nav/InstallPrompt';
import { LogoLockup } from './Logo';
import { IceStrip } from './nav/IceStrip';
import { MobileNav } from './NavLinks';
import { MegaNav, type MegaPhotos } from './nav/MegaNav';
import { getSessionUser } from '@/lib/session';
import { getSite } from '@/lib/siteSettings';
import { iceToday } from '@/lib/booking/iceToday';
import { iceStripDays } from '@/lib/booking/iceStrip';
import { photosBySlot, toWebPhoto } from '@/lib/media';
import { isStaff } from '@/lib/staff';
import { ACTIVE_LOCALES, getLocale } from '@/lib/i18n/server';
import { LangSwitch } from './nav/LangSwitch';
import { getT } from '@/lib/i18n/server';

async function megaPhotos(): Promise<MegaPhotos> {
  try {
    const all = await photosBySlot();
    const first = (...slots: string[]) => {
      for (const s of slots) {
        const p = all[s]?.[0];
        if (p) return toWebPhoto(p, '4:3');
      }
      return null;
    };
    return { lad: first('ladova-plocha', 'komplex'), skyboxy: first('skyboxy'), bufet: first('bufet'), ihrisko: first('ihrisko'), fitness: first('posilnovna', 'wellness') };
  } catch {
    return { lad: null, skyboxy: null, bufet: null, ihrisko: null, fitness: null };
  }
}

// Lišta „Ľad dnes“ (hodiny dňa ako výsledková tabuľa) + tmavomodrá hlavička s menu.
export async function Header() {
  const t = await getT();
  const [user, ice, strip, photos, site, locale] = await Promise.all([getSessionUser(), iceToday(), iceStripDays(), megaPhotos(), getSite(), getLocale()]);
  const staff = user ? isStaff(user.role) : false;
  const nowHour = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Europe/Bratislava' }).format(new Date())) % 24;
  return (
    <>
      <IceStrip days={strip} nowHour={nowHour} />
      <header className="hd nh">
        <div className="nh__in">
          <Link href="/" className="nh__logo" aria-label={t('I-SPORT COMPLEX, domov')}>
            <LogoLockup height={34} title="I-SPORT COMPLEX" />
          </Link>
          <MegaNav ice={ice} photos={photos} />
          <div className="nh__r">
            {ACTIVE_LOCALES.length > 1 ? <LangSwitch locale={locale} locales={ACTIVE_LOCALES} /> : null}
            {staff ? (
              <Link href="/admin" className="nh__adm">
                {t('Administrácia')}
              </Link>
            ) : null}
            <Link href={user ? '/ucet' : '/prihlasenie'} className="nh__ic" aria-label={user ? t('Môj účet') : t('Prihlásiť sa')} title={user ? t('Môj účet') : t('Prihlásiť sa')}>
              <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
                <circle cx="12" cy="10" r="3" fill="none" stroke="currentColor" strokeWidth="1.7" />
                <path d="M6.5 18c1.5-2 3.3-3 5.5-3s4 1 5.5 3" fill="none" stroke="currentColor" strokeWidth="1.7" />
              </svg>
            </Link>
            <MobileNav locale={locale} locales={ACTIVE_LOCALES} loggedIn={Boolean(user)} staff={staff} address={`${site.hall.street} · ${site.hall.city.replace(/^\d{3}\s?\d{2}\s*/, '')}`} />
          </div>
        </div>
      </header>
      <BottomNav loggedIn={Boolean(user)} />
      <InstallPrompt />
    </>
  );
}
