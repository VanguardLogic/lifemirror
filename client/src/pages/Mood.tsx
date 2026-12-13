import React, { useEffect, useState, useCallback } from 'react';
import { CloudRain, Frown, Laugh, Meh, Smile } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';
import { useApi } from '../services/api';
import type { PreviewMoodLog } from '../services/previewStore';

const moodOptions = [
  { label: 'Awful', Icon: CloudRain },
  { label: 'Sad', Icon: Frown },
  { label: 'Neutral', Icon: Meh },
  { label: 'Happy', Icon: Smile },
  { label: 'Great', Icon: Laugh },
];

function safeDate(dateStr: string) {
  const parsed = parseISO(dateStr);
  return isValid(parsed) ? format(parsed, 'MMM d, yyyy') : dateStr;
}

const Mood: React.FC = () => {
  const { request } = useApi();
  const [logs, setLogs] = useState<PreviewMoodLog[]>([]);
  const [todayMood, setTodayMood] = useState(3);
  const [todayNote, setTodayNote] = useState('');
  const [todayStress, setTodayStress] = useState(40);
  const [savedFlag, setSavedFlag] = useState(false);

  const applyMoodLogs = useCallback((data: PreviewMoodLog[]) => {
    setLogs(data);
    const today = format(new Date(), 'yyyy-MM-dd');
    const todayLog = data.find((l) => l.date === today);
    if (todayLog) {
      setTodayMood(todayLog.mood);
      setTodayNote(todayLog.note || '');
      setTodayStress(todayLog.stress);
    }
  }, []);

  const fetchLogs = useCallback(async () => {
    try {
      const data = await request<PreviewMoodLog[]>('mood-logs');
      if (data) applyMoodLogs(data);
    } catch (error) {
      console.error('Failed to fetch logs', error);
    }
  }, [request, applyMoodLogs]);

  useEffect(() => {
    let active = true;
    request<PreviewMoodLog[]>('mood-logs')
      .then((data) => {
        if (active && data) applyMoodLogs(data);
      })
      .catch((error) => console.error('Failed to fetch logs', error));
    return () => {
      active = false;
    };
  }, [request, applyMoodLogs]);

  const handleSaveMood = async () => {
    try {
      await request('mood-logs', {
        method: 'POST',
        body: JSON.stringify({
          date: format(new Date(), 'yyyy-MM-dd'),
          mood: todayMood,
          note: todayNote,
          stress: todayStress,
          isFinal: true,
        }),
      });
      setSavedFlag(true);
      setTimeout(() => setSavedFlag(false), 2500);
      fetchLogs();
    } catch (error) {
      console.error('Failed to save mood', error);
    }
  };

  const ActiveMoodIcon = moodOptions[todayMood]?.Icon || Meh;

  return (
    <div className="page-grid">
      <div className="card span-2">
        <div className="card-header">
          <h3>Daily mood check-in</h3>
          {savedFlag && <span className="status-badge paid">Saved</span>}
        </div>

        <div className="mood-picker">
          {moodOptions.map(({ label, Icon }, index) => {
            const active = todayMood === index;
            return (
              <button
                key={label}
                type="button"
                className={`mood-option ${active ? 'active' : ''}`}
                onClick={() => setTodayMood(index)}
              >
                <Icon size={24} strokeWidth={1.75} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="modal-form-group">
          <label htmlFor="stress-range">
            Stress level <span className="mono-meta tabular-nums">{todayStress}%</span>
          </label>
          <input
            id="stress-range"
            type="range"
            min="0"
            max="100"
            value={todayStress}
            onChange={(e) => setTodayStress(Number(e.target.value))}
            className="range-input"
          />
        </div>

        <div className="modal-form-group">
          <label htmlFor="mood-journal">Journal note</label>
          <textarea
            id="mood-journal"
            value={todayNote}
            onChange={(e) => setTodayNote(e.target.value)}
            placeholder="Note key events or stressors from today"
            rows={4}
          />
        </div>

        <div className="modal-actions" style={{ justifyContent: 'flex-start', marginTop: '20px' }}>
          <button type="button" className="btn-primary" onClick={handleSaveMood}>
            Save check-in
          </button>
        </div>
      </div>

      <div className="card kpi-card">
        <div className="card-header">
          <h3>Current state</h3>
          <Smile size={17} strokeWidth={1.75} className="icon-muted" />
        </div>
        <div className="mood-summary-icon">
          <ActiveMoodIcon size={32} strokeWidth={1.75} />
        </div>
        <p className="kpi-value-sm">{moodOptions[todayMood]?.label}</p>
        <p className="kpi-label tabular-nums">Stress {todayStress}%</p>
      </div>

      <div className="card span-all">
        <div className="card-header">
          <h3>Mood history</h3>
          <span className="mono-meta">{logs.length} entries</span>
        </div>
        <ul className="log-list">
          {logs.slice(0, 12).map((log) => {
            const EntryIcon = moodOptions[log.mood]?.Icon || Meh;
            return (
              <li key={log._id} className="log-item">
                <div className="log-item-main">
                  <span className="time mono-meta">{safeDate(log.date)}</span>
                  <span className="mood-inline-badge">
                    <EntryIcon size={15} strokeWidth={1.75} />
                    <strong>{moodOptions[log.mood]?.label || 'Neutral'}</strong>
                  </span>
                  {log.note && <span className="log-note">{log.note}</span>}
                </div>
                <span className="value tabular-nums">Stress {log.stress}%</span>
              </li>
            );
          })}
          {logs.length === 0 && <li className="empty-state">No mood logs recorded</li>}
        </ul>
      </div>
    </div>
  );
};

export default Mood;
