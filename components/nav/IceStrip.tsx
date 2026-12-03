import Link from 'next/link';
import type { StripDay } from '@/lib/booking/iceStrip';
import { getT } from '@/lib/i18n/server';

const pad = (h: number) => `${String(h).padStart(2, '0')}:00`;
const eur = (v: number) => `${v.toLocaleString('sk-SK')} €`;

// Biely pás nad menu ako výsledky na NHL.com: sivý stĺpec s dátumom a za ním hodiny dňa.
// Štítok hore (PREBEHLO / NA ĽADE / OBSADENÉ / VOĽNÉ), veľký čas a pod ním cena alebo stav.
// Voľná hodina vedie rovno do rezervácie toho času.
export async function IceStrip({ days, nowHour }: { days: StripDay[]; nowHour: number }) {
  const t = await getT();
  const list = days
    .map((d) => ({ ...d, slots: d.today ? d.slots.filter((s) => s.hour >= nowHour - 2) : d.slots }))
    .filter((d) => d.slots.length);
  if (!list.length) return null;
  return (
    <div className="nt" aria-label={t('Ľad dnes a zajtra')}>
      <div className="nt__sc">
        {list.map((d) => (
          <div key={d.iso} className="nt__day">
            <span className="nt__d" aria-label={d.today ? t('Dnes') : t('Zajtra')}>
              <span>{d.dow}</span>
              <b>{d.num}</b>
              <span>{d.mon}</span>
            </span>
            <ol className="nt__row">
              {d.slots.map((s) => {
                const past = d.today && s.hour < nowHour;
                const live = d.today && s.hour === nowHour && !s.free;
                const state = past ? 'past' : live ? 'live' : s.ok ? 'free' : 'busy';
                const chip = { past: t('PREBEHLO'), live: t('NA ĽADE'), free: t('VOĽNÉ'), busy: t('OBSADENÉ') }[state];
                const sub = state === 'free' ? t('{eur} / hod.', { eur: eur(s.price) }) : state === 'live' ? t('práve sa hrá') : state === 'past' ? t('skončilo') : t('rezervované');
                const body = (
                  <>
                    <span className="nt__chip">{chip}</span>
                    <b>{pad(s.hour)}</b>
                    <span className="nt__sub">{sub}</span>
                  </>
                );
                return (
                  <li key={s.hour}>
                    {state === 'free' ? (
                      <Link href={`/rezervacia?datum=${d.iso}&cas=${s.hour}`} className={`nt__s is-${state}`} aria-label={t('{pad}, voľné, {eur} – rezervovať', { pad: pad(s.hour), eur: eur(s.price) })}>
                        {body}
                      </Link>
                    ) : (
                      <span className={`nt__s is-${state}`}>{body}</span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
      <Link href="/rezervacia" className="nt__cal" aria-label={t('Celý rozpis ľadu')}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="5" width="16" height="15" rx="1" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M4 10h16M9 3v4M15 3v4" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </Link>
    </div>
  );
}
