"use client";
import { useEffect, useState } from 'react';
import { useDB, type WeightRecord, type FeedRecord } from '@/lib/db';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function ReportsPage() {
  const db = useDB();
  const [weights, setWeights] = useState<WeightRecord[]>([]);
  const [feeds, setFeeds] = useState<FeedRecord[]>([]);

  useEffect(() => { (async ()=>{
    setWeights(await db.weights.toArray());
    setFeeds(await db.feeds.toArray());
  })(); }, [db]);

  const data = {
    labels: weights.map(w => w.date),
    datasets: [
      {
        label: 'Weight (kg) sample',
        data: weights.map(w => w.weightKg),
        borderColor: 'rgb(59,130,246)',
      },
    ],
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Reporting & Analytics</h1>
      <div className="rounded border bg-white p-4">
        <div className="font-medium mb-4">Weight Trend</div>
        <Line data={data} options={{ responsive: true, plugins:{ legend:{ position:'bottom' }}}} />
      </div>
    </div>
  );
}
