import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  // Sitamarhi, Bihar approx coordinates
  const lat = 26.59;
  const lon = 85.49;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation`;
  const res = await fetch(url, { next: { revalidate: 1800 } });
  const data = await res.json();
  return NextResponse.json({
    temperature: data?.current?.temperature_2m ?? null,
    humidity: data?.current?.relative_humidity_2m ?? null,
    precipitation: data?.current?.precipitation ?? null,
  });
}
