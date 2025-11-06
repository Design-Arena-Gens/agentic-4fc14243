"use client";
import React, { useEffect, useMemo } from 'react';
import { useDB } from '@/lib/db';
import { getFarmKPIs } from '@/lib/analytics';
import Link from 'next/link';

export default function Dashboard() {
  const db = useDB();
  const [goatCount, setGoatCount] = React.useState(0);
  const [alertsCount, setAlertsCount] = React.useState(0);
  const [kpis, setKpis] = React.useState({ adg: 0, fcr: 0, vaccinationDue: 0 });
  const [weather, setWeather] = React.useState<{ temperature: number|null; humidity: number|null; precipitation: number|null }|null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const g = await db.goats.count();
      const a = await db.alerts.filter((al: any) => al.resolved === false).count();
      const analytics = await getFarmKPIs(db);
      try {
        const w = await fetch('/api/weather', { cache: 'no-store' }).then(r=>r.json());
        if (active) setWeather(w);
      } catch {}
      if (!active) return;
      setGoatCount(g);
      setAlertsCount(a);
      setKpis(analytics);
    })();
    return () => { active = false; };
  }, [db]);

  const cards = useMemo(() => ([
    { title: 'Total Goats', value: goatCount, href: '/goats' },
    { title: 'Open Alerts', value: alertsCount, href: '/alerts' },
    { title: 'Avg Daily Gain (g/day)', value: Math.round(kpis.adg), href: '/weights' },
    { title: 'Feed Conversion Ratio', value: kpis.fcr.toFixed(2), href: '/nutrition' },
    { title: 'Vaccinations Due', value: kpis.vaccinationDue, href: '/health' },
  ]), [goatCount, alertsCount, kpis]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map(card => (
          <Link key={card.title} href={card.href} className="block">
            <div className="rounded border bg-white p-4 hover:shadow">
              <div className="text-sm text-slate-500">{card.title}</div>
              <div className="text-2xl font-bold mt-2">{card.value}</div>
            </div>
          </Link>
        ))}
        <div className="rounded border bg-white p-4">
          <div className="text-sm text-slate-500">Weather (Sitamarhi)</div>
          <div className="mt-2 text-sm">
            <div>Temp: {weather?.temperature ?? '-'}?C</div>
            <div>Humidity: {weather?.humidity ?? '-'}%</div>
            <div>Precip: {weather?.precipitation ?? '-'} mm</div>
          </div>
        </div>
      </div>
    </div>
  );
}
