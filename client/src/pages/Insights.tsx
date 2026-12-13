import React, { useEffect, useState } from 'react';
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
  Filler,
} from 'chart.js';
import { format, parseISO, isValid } from 'date-fns';
import { useApi } from '../services/api';
import type { PreviewDatabase } from '../services/previewStore';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const Insights: React.FC = () => {
  const { request } = useApi();
  const [data, setData] = useState<PreviewDatabase | null>(null);

  useEffect(() => {
    let active = true;
    request<PreviewDatabase>('dashboard/all')
      .then((res) => {
        if (active && res) setData(res);
      })
      .catch((err) => console.error('Insights fetch error:', err));
    return () => {
      active = false;
    };
  }, [request]);

  const moodLogs = [...(data?.moodLogs || [])].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
  const fitnessLogs = data?.fitnessLogs || [];

  const labels =
    moodLogs.length > 0
      ? moodLogs.map((l) => {
          const parsed = parseISO(l.date);
          return isValid(parsed) ? format(parsed, 'EEE') : l.date;
        })
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const moodWellnessSeries =
    moodLogs.length > 0
      ? moodLogs.map((l) => Math.round((l.mood / 4) * 60 + (100 - l.stress) * 0.4))
      : [68, 72, 74, 70, 82, 85, 79];

  const stressSeries =
    moodLogs.length > 0 ? moodLogs.map((l) => Number(l.stress || 0)) : [42, 54, 46, 48, 31, 26, 38];

  const avgSteps = (() => {
    const stepEntries = fitnessLogs.filter((l) => l.type === 'steps');
    if (stepEntries.length === 0) return 0;
    const sum = stepEntries.reduce((acc, l) => acc + Number(l.value || 0), 0);
    return Math.round(sum / stepEntries.length);
  })();

  const avgSleep = (() => {
    const sleepEntries = fitnessLogs.filter((l) => l.type === 'sleep');
    if (sleepEntries.length === 0) return '0.0';
    const sum = sleepEntries.reduce((acc, l) => acc + Number(l.value || 0), 0);
    return (sum / sleepEntries.length).toFixed(1);
  })();

  const completedTasks = (data?.tasks || []).filter((t) => t.completed).length;
  const totalTasks = (data?.tasks || []).length;

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Wellness index',
        data: moodWellnessSeries,
        fill: true,
        borderColor: '#0f766e',
        backgroundColor: 'rgba(15, 118, 110, 0.1)',
        tension: 0.3,
        borderWidth: 2,
        pointRadius: 3,
      },
      {
        label: 'Stress %',
        data: stressSeries,
        fill: false,
        borderColor: '#a1a1aa',
        borderDash: [4, 4],
        tension: 0.3,
        borderWidth: 1.5,
        pointRadius: 2,
      },
    ],
  };

  const options = {
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        align: 'end' as const,
        labels: { boxWidth: 10, font: { size: 12, family: 'Inter, sans-serif' } },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { family: 'JetBrains Mono, monospace', size: 11 } } },
      y: {
        min: 0,
        max: 100,
        grid: { color: 'rgba(24, 24, 27, 0.06)' },
        ticks: { font: { family: 'JetBrains Mono, monospace', size: 11 } },
      },
    },
  };

  return (
    <div className="insights-layout">
      <div className="card insights-main-chart">
        <div className="card-header">
          <div>
            <h3>7-day wellness &amp; stress</h3>
            <p className="card-subtitle">Computed from mood check-ins and stress ratings</p>
          </div>
        </div>
        <div className="chart-container" style={{ position: 'relative', height: '300px', width: '100%' }}>
          <Line data={chartData} options={options} />
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Summary metrics</h3>
        </div>
        <ul className="metric-summary-list">
          <li>
            <span>Average daily steps</span>
            <strong className="tabular-nums">{avgSteps.toLocaleString()}</strong>
          </li>
          <li>
            <span>Average sleep</span>
            <strong className="tabular-nums">{avgSleep} hrs</strong>
          </li>
          <li>
            <span>Tasks completed</span>
            <strong className="tabular-nums">
              {completedTasks} / {totalTasks}
            </strong>
          </li>
          <li>
            <span>Tracked habits</span>
            <strong className="tabular-nums">{data?.habits?.length || 0}</strong>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Insights;
