import React, { useEffect, useState, useCallback } from 'react';
import { Activity, Flame, Plus, User } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';
import { useApi } from '../services/api';
import type { PreviewFitnessLog } from '../services/previewStore';

function formatLogTimestamp(dateStr: string, timeStr: string) {
  const parsed = parseISO(`${dateStr}T${timeStr || '09:00'}`);
  return isValid(parsed) ? format(parsed, 'MMM d, h:mm a') : `${dateStr} ${timeStr}`;
}

const Fitness: React.FC = () => {
  const { request } = useApi();
  const [logs, setLogs] = useState<PreviewFitnessLog[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [type, setType] = useState('steps');
  const [value, setValue] = useState('');

  const fetchLogs = useCallback(async () => {
    try {
      const data = await request<PreviewFitnessLog[]>('fitness-logs');
      if (data) setLogs(data);
    } catch (error) {
      console.error('Failed to fetch logs', error);
    }
  }, [request]);

  useEffect(() => {
    let active = true;
    request<PreviewFitnessLog[]>('fitness-logs')
      .then((data) => {
        if (active && data) setLogs(data);
      })
      .catch((error) => console.error('Failed to fetch logs', error));
    return () => {
      active = false;
    };
  }, [request]);

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    let unit = 'kcal';
    switch (type) {
      case 'steps':
        unit = 'steps';
        break;
      case 'sleep':
        unit = 'hours';
        break;
      case 'water_intake':
        unit = 'ml';
        break;
      case 'workout':
        unit = 'mins';
        break;
      case 'weight':
        unit = 'kg';
        break;
      default:
        unit = 'kcal';
    }

    try {
      await request('fitness-logs', {
        method: 'POST',
        body: JSON.stringify({
          date: format(now, 'yyyy-MM-dd'),
          time: format(now, 'HH:mm'),
          type,
          value: Number(value),
          unit,
        }),
      });
      setIsModalOpen(false);
      setValue('');
      fetchLogs();
    } catch (error) {
      console.error('Failed to add log', error);
    }
  };

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayLogs = logs.filter((l) => l.date === today);
  const totalSteps = todayLogs.filter((l) => l.type === 'steps').reduce((acc, curr) => acc + Number(curr.value), 0);
  const totalCalories = todayLogs
    .filter((l) => l.type === 'calories_out')
    .reduce((acc, curr) => acc + Number(curr.value), 0);

  const weightLogs = logs
    .filter((l) => l.type === 'weight')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const currentWeight = weightLogs.length > 0 ? weightLogs[0].value : '--';

  return (
    <div className="page-grid">
      {isModalOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Log activity">
          <div className="modal-dialog">
            <h3>Log activity</h3>
            <form onSubmit={handleAddLog}>
              <div className="modal-form-group">
                <label htmlFor="fit-type">Activity type</label>
                <select id="fit-type" value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="steps">Steps</option>
                  <option value="calories_out">Calories burned</option>
                  <option value="sleep">Sleep (hours)</option>
                  <option value="water_intake">Water intake (ml)</option>
                  <option value="workout">Workout (minutes)</option>
                  <option value="weight">Body weight (kg)</option>
                </select>
              </div>
              <div className="modal-form-group">
                <label htmlFor="fit-value">Value</label>
                <input
                  id="fit-value"
                  type="number"
                  step="0.1"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="75.5"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card kpi-card">
        <div className="card-header">
          <h3>Steps today</h3>
          <Activity size={17} strokeWidth={1.75} className="icon-muted" />
        </div>
        <p className="kpi-value tabular-nums">{totalSteps.toLocaleString()}</p>
        <p className="kpi-label">Target 10,000 steps</p>
      </div>

      <div className="card kpi-card">
        <div className="card-header">
          <h3>Calories burned</h3>
          <Flame size={17} strokeWidth={1.75} className="icon-muted" />
        </div>
        <p className="kpi-value tabular-nums">{totalCalories.toLocaleString()}</p>
        <p className="kpi-label">kcal logged today</p>
      </div>

      <div className="card kpi-card">
        <div className="card-header">
          <h3>Current weight</h3>
          <User size={17} strokeWidth={1.75} className="icon-muted" />
        </div>
        <p className="kpi-value tabular-nums">{currentWeight} kg</p>
        <p className="kpi-label">Latest body metric</p>
      </div>

      <div className="card span-all">
        <div className="card-header">
          <h3>Activity log</h3>
          <button type="button" className="btn-primary btn-sm" onClick={() => setIsModalOpen(true)}>
            <Plus size={15} strokeWidth={1.75} />
            <span>Log activity</span>
          </button>
        </div>
        <ul className="log-list">
          {logs.slice(0, 14).map((log) => (
            <li key={log._id} className="log-item">
              <div className="log-item-main">
                <span className="time mono-meta">{formatLogTimestamp(log.date, log.time)}</span>
                <strong className="log-label">{log.type.replace('_', ' ')}</strong>
              </div>
              <span className="value tabular-nums">
                {Number(log.value).toLocaleString()} {log.unit}
              </span>
            </li>
          ))}
          {logs.length === 0 && <li className="empty-state">No activities logged yet</li>}
        </ul>
      </div>
    </div>
  );
};

export default Fitness;
