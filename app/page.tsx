import type { ZoneInfo } from '@/components/home/ComplexExplorer';
import { ComplexGate } from '@/components/home/ComplexGate';
import { getSite } from '@/lib/siteSettings';
import { getBookingSettings } from '@/lib/booking/settings';
import { iceStripDays } from '@/lib/booking/iceStrip';
import { photosBySlot, toWebPhoto, SLOTS, SLOT_PAGE, type WebPhoto } from '@/lib/media';
import { articleVideos, homeArticles, latestInCategory } from '@/lib/articles/queries';
import { socialCounts } from '@/lib/articles/social';
import { kosiceWeather } from '@/lib/weather';
import { JsonLd } from '@/components/JsonLd';
import { appUrl } from '@/lib/requestInfo';
import { getT } from '@/lib/i18n/server';
import { Areal, ClubPromo, Galleries, Lead, Numbers, Recaps, Spotlight, ThreeLists, Videos, type ArealCard, type GalleryCard, type NumCol } from '@/components/nhl/HomeSections';

const eur = (v: number) => `${v.toLocaleString('sk-SK')} €`;
const pad = (h: number) => `${String(h).padStart(2, '0')}:00`;
const h2 = (h: number) => String(h).padStart(2, '0');

// údaje o hale pre Google (Mapy, vyhľadávanie) – len to, čo je naozaj vyplnené
function businessLd(site: Awaited<ReturnType<typeof getSite>>) {
  const base = appUrl() ?? '';
  const days = [['Mo', 'Tu', 'We', 'Th', 'Fr'], ['Sa'], ['Su']];
  const hours = site.hours
    .map((h, i) => {
      const m = /(\d{1,2})[:.](\d{2})\s*[–-]\s*(\d{1,2})[:.](\d{2})/.exec(h.time);
      return m ? { '@type': 'OpeningHoursSpecification', dayOfWeek: days[i]?.map((d) => `https://schema.org/${{ Mo: 'Monday', Tu: 'Tuesday', We: 'Wednesday', Th: 'Thursday', Fr: 'Friday', Sa: 'Saturday', Su: 'Sunday' }[d]}`), opens: `${m[1].padStart(2, '0')}:${m[2]}`, closes: `${m[3].padStart(2, '0')}:${m[4]}` } : null;
    })
    .filter(Boolean);
  const [zip, ...rest] = site.hall.city.split(' ');
  return {
    '@context': 'https://schema.org',
    '@type': 'SportsActivityLocation',
    name: 'I-SPORT COMPLEX',
    description: 'Tréningová hokejová hala v Košiciach na Juhu – prenájom ľadu online, skyboxy, bufet a futbalové ihrisko.',
    url: base || undefined,
    image: base ? `${base}/brand/logo-slogan-na-tmave.svg` : undefined,
    telephone: site.phone || undefined,
    email: site.email || undefined,
    address: { '@type': 'PostalAddress', streetAddress: site.hall.street, postalCode: /^\d/.test(zip) ? `${zip} ${rest[0] ?? ''}`.trim() : undefined, addressLocality: 'Košice', addressCountry: 'SK' },
    geo: site.hall.lat && site.hall.lng ? { '@type': 'GeoCoordinates', latitude: Number(site.hall.lat), longitude: Number(site.hall.lng) } : undefined,
    openingHoursSpecification: hours.length ? hours : undefined,
    sameAs: [site.social.facebook, site.social.instagram].filter(Boolean),
  };
}

export default async function HomePage() {
  const t = await getT();
  const [site, settings, news, strip, photoMap, weather, videos, kempy, oznamy, turnaje] = await Promise.all([
    getSite(),
    getBookingSettings(),
    homeArticles(),
    iceStripDays(),
    photosBySlot().catch(() => ({}) as Awaited<ReturnType<typeof photosBySlot>>),
    kosiceWeather(),
    articleVideos().catch(() => []),
    latestInCategory('kempy'),
    latestInCategory('oznamy'),
    latestInCategory('turnaje'),
  ]);
  const renderedAt = Date.now();
  const nowHour = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Europe/Bratislava' }).format(renderedAt)) % 24;
  const counts = await socialCounts(news.slice(0, 4).map((a) => a.id));

  const photos = (slot: string, ratio = '4:3'): WebPhoto[] => (photoMap[slot] ?? []).map((p) => toWebPhoto(p, ratio)).filter((p): p is WebPhoto => p !== null);
  const first = (...slots: string[]) => slots.map((x) => photos(x)[0]).find(Boolean) ?? null;

  // areál pre 3D prehliadku (otvorí sa až po kliknutí na odkaz #komplex)
  const zones: ZoneInfo[] = [
    { zone: 'ice', name: t('Ľadová plocha'), hall: t('Hala 1'), text: t('Celá plocha s mantinelmi, šatňa v cene a úprava ľadu pred každým blokom. Hodinu si rezervuješ online, kluby aj na celú sezónu.'), href: '/rezervacia', cta: t('Rezervovať ľad'), photos: photos('ladova-plocha') },
    { zone: 'sky', name: t('Skyboxy'), hall: t('Hala 1 · poschodie'), text: t('Presklené boxy nad ľadom. Rodičia a hostia sledujú tréning v teple, s výhľadom na celú plochu.'), href: '/bufet-skyboxy', cta: t('Skyboxy a bufet'), photos: photos('skyboxy') },
    { zone: 'food', name: t('Bufet'), hall: t('Hala 1 · prízemie'), text: t('Teplé nápoje a občerstvenie priamo v hale – pred tréningom, cez prestávku aj po zápase.'), href: '/bufet-skyboxy', cta: t('Ponuka bufetu'), photos: photos('bufet') },
    { zone: 'pitch', name: t('Ihrisko'), hall: t('Medzi halami'), text: t('Vonkajšie futbalové ihrisko medzi halou 1 a halou 2 – na tréningy aj zápasy.'), href: '/ihrisko', cta: t('Ihrisko'), photos: photos('ihrisko') },
    { zone: 'gym', name: t('Posilňovňa'), hall: t('Hala 2 · poschodie'), text: t('Samostatná hala 2 na druhej strane ihriska. Posilňovňu pre hráčov aj verejnosť pripravujeme – otvorenie oznámime v novinkách.'), href: '/fitness-wellness', cta: t('Viac o hale 2'), soon: true, photos: photos('posilnovna') },
    { zone: 'well', name: t('Wellness'), hall: t('Hala 2 · prízemie'), text: t('Regenerácia po tréningu v hale 2. Wellness pripravujeme spolu s posilňovňou.'), href: '/fitness-wellness', cta: t('Viac o hale 2'), soon: true, photos: photos('wellness') },
  ];

  // Ľad v číslach: voľné hodiny (dnes, potom zajtra), cenník, otváracie hodiny
  const p = settings.prices.full;
  const freeRows: NumCol['rows'] = [];
  for (const d of strip) {
    for (const s of d.slots) {
      if (!s.ok || (d.today && s.hour <= nowHour)) continue;
      if (freeRows.length >= 4) break;
      freeRows.push({ a: `${d.today ? '' : `${t('Zajtra')} `}${pad(s.hour)} – ${pad(s.hour + 1)}`, b: eur(s.price), href: `/rezervacia?datum=${d.iso}&cas=${s.hour}` });
    }
  }
  const todayFree = strip[0]?.today ? strip[0].slots.filter((s) => s.ok && s.hour > nowHour) : [];
  const prices = [...new Set([p.offPeak, p.peak, p.weekend])];
  const hours = site.hours.filter((h) => h.time.trim());
  const cols: NumCol[] = [
    {
      photo: first('ladova-plocha', 'komplex'),
      kicker: t('Voľné dnes'),
      title: todayFree.length ? t('od {time}', { time: pad(todayFree[0].hour) }) : t('Dnes je ľad obsadený'),
      sub: todayFree.length ? t('ďalšie časy v rozpise ľadu') : t('voľné časy na ďalšie dni sú v rozpise'),
      big: String(todayFree.length),
      unit: t.n(todayFree.length, 'HODINA|HODINY|HODÍN'),
      rows: freeRows.length ? freeRows : [{ a: t('Rozpis ľadu na celý týždeň'), b: '', href: '/rezervacia' }],
      href: '/rezervacia',
    },
    {
      photo: first('skyboxy', 'bufet', 'komplex'),
      kicker: t('Cenník'),
      title: t('Celá ľadová plocha'),
      sub: t('šatňa a úprava ľadu v cene'),
      big: eur(Math.min(...prices)),
      unit: prices.length > 1 ? t('OD / HOD.') : t('ZA HODINU'),
      rows: [
        { a: t('Pracovné dni do {h}', { h: pad(settings.peakFromHour) }), b: eur(p.offPeak) },
        { a: t('Pracovné dni od {h}', { h: pad(settings.peakFromHour) }), b: eur(p.peak) },
        { a: t('Víkend a sviatky'), b: eur(p.weekend) },
        { a: t('Zrušenie zadarmo'), b: t('do {n} h', { n: settings.cancelFreeHours }) },
      ],
      href: '/cennik',
    },
    {
      photo: first('komplex', 'ihrisko'),
      kicker: t('Otvorené'),
      title: t('Ľad každý deň'),
      sub: t('rezervácia online kedykoľvek'),
      big: `${h2(settings.openHour)}–${h2(settings.closeHour)}`,
      unit: t('HODÍN'),
      rows: hours.length ? hours.map((h) => ({ a: h.days, b: h.time })) : [{ a: t('Ľad'), b: `${pad(settings.openHour)} – ${pad(settings.closeHour)}` }],
      href: '/kontakt',
    },
  ];

  // fotogalérie podľa sekcií (len sekcie s fotkami)
  const galleries: GalleryCard[] = SLOTS.filter((s) => s.key !== 'prehliadka')
    .map((s) => ({ s, ph: photos(s.key, '16:9') }))
    .filter((x) => x.ph.length)
    .sort((a, b) => b.ph.length - a.ph.length)
    .map((x) => ({ href: `/fotky?sekcia=${x.s.key}`, title: t(x.s.label), count: x.ph.length, photo: x.ph[0] }));

  const where: Record<string, string> = { 'ladova-plocha': t('Hala 1'), skyboxy: t('Hala 1 · poschodie'), bufet: t('Hala 1 · prízemie'), ihrisko: t('Medzi halami'), posilnovna: t('Hala 2'), wellness: t('Hala 2'), komplex: t('Areál zvonka') };
  const areal: ArealCard[] = (['ladova-plocha', 'skyboxy', 'bufet', 'ihrisko', 'posilnovna', 'wellness', 'komplex'] as const)
    .map((k) => ({ k, ph: photos(k, '16:9')[0] }))
    .filter((x) => x.ph)
    .map((x) => ({ href: SLOT_PAGE[x.k], title: t(SLOTS.find((s) => s.key === x.k)?.label ?? ''), where: where[x.k], photo: x.ph as WebPhoto }));
  const pano = (photoMap.prehliadka ?? []).length > 0;

  return (
    <div className="nsk">
      <div className="nct">
        <Lead items={news.slice(0, 12)} counts={counts} />
        <Videos items={videos} />
        <ClubPromo photo={first('ladova-plocha', 'komplex')} />
        <Spotlight items={news.slice(12, 18)} />
        <Numbers cols={cols} />
        <Recaps items={videos.slice(4, 8)} />
        <Galleries items={galleries} />
        <ThreeLists
          cols={[
            { title: t('Kempy a nábor'), href: '/aktuality?kategoria=kempy', items: kempy },
            { title: t('Oznamy'), href: '/aktuality?kategoria=oznamy', items: oznamy },
            { title: t('Turnaje a zápasy'), href: '/aktuality?kategoria=turnaje', items: turnaje },
          ]}
        />
        <Areal items={areal} pano={pano} boxPhoto={first('ladova-plocha', 'komplex', 'skyboxy')} />
      </div>
      <ComplexGate
        zones={zones}
        now={renderedAt}
        weather={weather}
        head={
          <h2 id="cx2-t" className="nx__h nx__h--w">
            {t('Areál v 3D')}
          </h2>
        }
      />
      <JsonLd data={businessLd(site)} />
    </div>
  );
}
