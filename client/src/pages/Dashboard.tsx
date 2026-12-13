import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  Circle,
  CreditCard,
  HeartPulse,
  Lock,
  Smile,
  ArrowUpRight,
  CloudRain,
  Frown,
  Meh,
  Laugh,
  HelpCircle,
} from 'lucide-react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import { format, parseISO, isValid } from 'date-fns';
import { useApi } from '../services/api';
import type { PreviewDatabase, PreviewTask } from '../services/previewStore';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const moodLabels = ['Awful', 'Sad', 'Neutral', 'Happy', 'Great'];

function MoodIcon({ mood }: { mood?: number }) {
  const props = { size: 22, strokeWidth: 1.75 };
  switch (mood) {
    case 0:
      return <CloudRain {...props} />;
    case 1:
      return <Frown {...props} />;
    case 2:
      return <Meh {...props} />;
    case 3:
      return <Smile {...props} />;
    case 4:
      return <Laugh {...props} />;
    default:
      return <HelpCircle {...props} />;
  }
}

function safeFormatDate(value?: string, fmt = 'MMM d'): string {
  if (!value) return '';
  const parsed = parseISO(value);
  return isValid(parsed) ? format(parsed, fmt) : value;
}

function computeScores(d: PreviewDatabase) {
  const tasks = d.tasks || [];
  const bills = d.bills || [];
  const fitnessLogs = d.fitnessLogs || [];
  const moodLogs = d.moodLogs || [];
  const assets = d.assets || [];

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const taskScore = Math.round(totalTasks > 0 ? (completedTasks / totalTasks) * 10 : 5);

  const unpaidBills = bills.filter((b) => !b.paid).length;
  const financeScore = Math.round(Math.max(0, 10 - unpaidBills * 2));

  const today = format(new Date(), 'yyyy-MM-dd');
  const hasActivity = fitnessLogs.some((l) => l.date === today);
  const fitnessScore = hasActivity ? 8 : 4;

  const todayMood = moodLogs.find((l) => l.date === today);
  const moodScore = Math.round(todayMood ? (todayMood.mood / 4) * 10 : 5);

  const digitalScore = Math.min(10, assets.length * 2);

  const lifeScore = Math.round(
    taskScore * 2.5 + financeScore * 2.0 + fitnessScore * 2.0 + moodScore * 2.0 + digitalScore * 1.5,
  );

  return { lifeScore, taskScore, financeScore, fitnessScore, moodScore, digitalScore };
}

const Dashboard: React.FC = () => {
  const { request } = useApi();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PreviewDatabase | null>(null);

  const refresh = useCallback(async () => {
    try {
      const result = await request<PreviewDatabase>('dashboard/all');
      if (result) {
        setData(result);
      }
    } catch (error) {
      console.error('Dashboard fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    let active = true;
    request<PreviewDatabase>('dashboard/all')
      .then((result) => {
        if (active && result) setData(result);
      })
      .catch((error) => console.error('Dashboard fetch error:', error))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [request]);

  const handlePayBill = async (billId: string) => {
    try {
      await request(`bills/${billId}`, {
        method: 'PUT',
        body: JSON.stringify({ paid: true }),
      });
      await refresh();
    } catch (error) {
      console.error('Failed to mark bill paid:', error);
    }
  };

  const handleToggleTask = async (task: PreviewTask) => {
    try {
      await request(`tasks/${task._id}`, {
        method: 'PUT',
        body: JSON.stringify({ completed: !task.completed }),
      });
      await refresh();
    } catch (error) {
      console.error('Failed to toggle task:', error);
    }
  };

  if (loading) {
    return <div className="loading-inline">Loading workspace</div>;
  }

  const scores = data
    ? computeScores(data)
    : { lifeScore: 0, taskScore: 0, financeScore: 0, fitnessScore: 0, moodScore: 0, digitalScore: 0 };

  const radarData = {
    labels: ['Tasks', 'Finance', 'Fitness', 'Mood', 'Vault'],
    datasets: [
      {
        label: 'Balance',
        data: [
          scores.taskScore,
          scores.financeScore,
          scores.fitnessScore,
          scores.moodScore,
          scores.digitalScore,
        ],
        backgroundColor: 'rgba(15, 118, 110, 0.14)',
        borderColor: '#0f766e',
        borderWidth: 2,
        pointBackgroundColor: '#0f766e',
        pointRadius: 3,
      },
    ],
  };

  const radarOptions = {
    scales: {
      r: {
        angleLines: { color: 'rgba(24, 24, 27, 0.08)' },
        grid: { color: 'rgba(24, 24, 27, 0.06)' },
        pointLabels: {
          font: { size: 12, family: 'Inter, sans-serif' },
          color: '#52525b',
        },
        suggestedMin: 0,
        suggestedMax: 10,
        ticks: { display: false, stepSize: 2 },
      },
    },
    plugins: {
      legend: { display: false },
    },
    maintainAspectRatio: false,
  };

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const allTasks = data?.tasks || [];
  const upcomingTasks = allTasks.filter((t) => !t.completed).slice(0, 4);
  const unpaidBills = (data?.bills || []).filter((b) => !b.paid);
  const totalDue = unpaidBills.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  const todayMood = (data?.moodLogs || []).find((l) => l.date === todayStr) || data?.moodLogs?.[0];
  const todaySteps =
    (data?.fitnessLogs || [])
      .filter((l) => l.date === todayStr && l.type === 'steps')
      .reduce((acc, c) => acc + Number(c.value || 0), 0) || 0;

  return (
    <section className="dashboard-grid" id="dashboard-grid">
      <div className="card kpi-card">
        <div className="card-header">
          <h3>Mood snapshot</h3>
          <Smile size={17} strokeWidth={1.75} className="icon-muted" />
        </div>
        <div className="kpi-mood-row">
          <span className="kpi-mood-badge">
            <MoodIcon mood={todayMood?.mood} />
          </span>
          <span className="kpi-value-sm">{todayMood ? moodLabels[todayMood.mood] : 'Not logged'}</span>
        </div>
        <p className="kpi-label">
          {todayMood ? `Stress ${todayMood.stress}%` : 'Log a daily check-in'}
        </p>
      </div>

      <div className="card kpi-card">
        <div className="card-header">
          <h3>Steps today</h3>
          <HeartPulse size={17} strokeWidth={1.75} className="icon-muted" />
        </div>
        <div className="kpi-value-row">
          <Activity size={18} strokeWidth={1.75} className="text-accent" />
          <p className="kpi-value tabular-nums">{todaySteps.toLocaleString()}</p>
        </div>
        <p className="kpi-label">Target 10,000 daily steps</p>
      </div>

      <div className="card kpi-card">
        <div className="card-header">
          <h3>Outstanding bills</h3>
          <CreditCard size={17} strokeWidth={1.75} className="icon-muted" />
        </div>
        <p className="kpi-value tabular-nums">₹{totalDue.toLocaleString()}</p>
        <p className="kpi-label">
          {unpaidBills.length === 0 ? 'All bills settled' : `${unpaidBills.length} pending payments`}
        </p>
      </div>

      <div className="card kpi-card">
        <div className="card-header">
          <h3>Digital vault</h3>
          <Lock size={17} strokeWidth={1.75} className="icon-muted" />
        </div>
        <p className="kpi-value tabular-nums">{data?.assets?.length || 0}</p>
        <p className="kpi-label">Saved credentials &amp; links</p>
      </div>

      <div className="card life-score">
        <div className="card-header">
          <div>
            <h3>Life score</h3>
            <p className="card-subtitle">Weighted balance across five areas</p>
          </div>
          <span className="card-metric tabular-nums">{scores.lifeScore}</span>
        </div>
        <div className="life-score-content">
          <div className="chart-container radar-wrap">
            <Radar data={radarData} options={radarOptions} />
          </div>
          <ul className="score-weights">
            <li>
              <span>Tasks (25%)</span>
              <strong className="tabular-nums">{scores.taskScore}/10</strong>
            </li>
            <li>
              <span>Finance (20%)</span>
              <strong className="tabular-nums">{scores.financeScore}/10</strong>
            </li>
            <li>
              <span>Fitness (20%)</span>
              <strong className="tabular-nums">{scores.fitnessScore}/10</strong>
            </li>
            <li>
              <span>Mood (20%)</span>
              <strong className="tabular-nums">{scores.moodScore}/10</strong>
            </li>
            <li>
              <span>Vault (15%)</span>
              <strong className="tabular-nums">{scores.digitalScore}/10</strong>
            </li>
          </ul>
        </div>
      </div>

      <div className="card ai-remedies">
        <div className="card-header">
          <h3>Priority actions</h3>
          <Link to="/finance" className="text-link">
            <span>Finance</span>
            <ArrowUpRight size={14} strokeWidth={1.75} />
          </Link>
        </div>
        <ul className="remedy-list">
          {unpaidBills.slice(0, 2).map((bill) => (
            <li key={bill._id} className="remedy-item" data-status="finance">
              <CreditCard size={16} strokeWidth={1.75} className="text-danger" />
              <div className="remedy-text">
                <p>Pay {bill.name}</p>
                <span>Due {safeFormatDate(bill.dueDate)}</span>
              </div>
              <button
                type="button"
                className="remedy-button tabular-nums"
                onClick={() => handlePayBill(bill._id)}
              >
                Pay ₹{Number(bill.amount).toLocaleString()}
              </button>
            </li>
          ))}
          {upcomingTasks.slice(0, 2).map((task) => (
            <li key={task._id} className="remedy-item" data-status="task">
              <Circle size={16} strokeWidth={1.75} className="text-accent" />
              <div className="remedy-text">
                <p>{task.text}</p>
                <span>Due {safeFormatDate(task.date)}</span>
              </div>
              <button
                type="button"
                className="remedy-button secondary"
                onClick={() => handleToggleTask(task)}
              >
                Done
              </button>
            </li>
          ))}
          {unpaidBills.length === 0 && upcomingTasks.length === 0 && (
            <li className="empty-state">No pending actions</li>
          )}
        </ul>
      </div>

      <div className="card tasks-schedule">
        <div className="card-header">
          <h3>Upcoming schedule</h3>
          <Link to="/tasks" className="text-link">
            <span>All tasks</span>
            <ArrowUpRight size={14} strokeWidth={1.75} />
          </Link>
        </div>
        <ul className="schedule-list">
          {allTasks.slice(0, 5).map((task) => (
            <li key={task._id} className={`schedule-item ${task.completed ? 'completed' : ''}`}>
              <button
                type="button"
                className="schedule-check"
                onClick={() => handleToggleTask(task)}
                aria-label={`Toggle ${task.text}`}
              >
                {task.completed ? (
                  <CheckCircle2 size={17} strokeWidth={1.75} className="text-accent" />
                ) : (
                  <Circle size={17} strokeWidth={1.75} className="icon-muted" />
                )}
              </button>
              <span className="schedule-title">{task.text}</span>
              <span className="schedule-date mono-meta">{safeFormatDate(task.date)}</span>
            </li>
          ))}
          {allTasks.length === 0 && <li className="empty-state">No tasks scheduled</li>}
        </ul>
      </div>
    </section>
  );
};

export default Dashboard;
