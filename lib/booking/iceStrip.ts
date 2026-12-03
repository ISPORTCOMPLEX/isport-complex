import 'server-only';
import { cache } from 'react';
import { nextDays } from '@/lib/dates';
import { getT } from '@/lib/i18n/server';
import { getBookingSettings } from './settings';
import { dayAvailability } from './availability';

export type StripSlot = { hour: number; ok: boolean; free: boolean; price: number };
export type StripDay = { iso: string; today: boolean; dow: string; num: string; mon: string; slots: StripSlot[] };

// Horný pás ako výsledky na NHL.com: dnešok a zajtrajšok, každá hodina ako jeden „zápas“. Raz za požiadavku.
export const iceStripDays = cache(async (): Promise<StripDay[]> => {
  const [s, t] = await Promise.all([getBookingSettings(), getT()]);
  try {
    const days = nextDays(2, t);
    const dow = new Intl.DateTimeFormat(t.intl, { timeZone: 'UTC', weekday: 'short' });
    const mon = new Intl.DateTimeFormat(t.intl, { timeZone: 'UTC', month: 'short' });
    return await Promise.all(
      days.map(async (d) => {
        const date = new Date(`${d.iso}T12:00:00Z`);
        const raw = await dayAvailability(s, d.iso).catch(() => []);
        return {
          iso: d.iso,
          today: d.today,
          dow: dow.format(date).replace('.', '').toUpperCase(),
          num: d.num,
          mon: mon.format(date).replace('.', '').toUpperCase(),
          slots: raw.map((x) => ({ hour: x.hour, ok: x.free && x.bookable, free: x.free, price: x.price })),
        };
      }),
    );
  } catch {
    return [];
  }
});
