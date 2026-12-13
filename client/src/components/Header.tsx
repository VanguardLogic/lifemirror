import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, AlertCircle, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../context/useAuth';
import { useApi } from '../services/api';
import type { PreviewDatabase } from '../services/previewStore';

interface HeaderProps {
  onOpenMenu: () => void;
}

const routeTitles: Record<string, string> = {
  '/': 'Overview',
  '/dashboard': 'Overview',
  '/tasks': 'Tasks & Habits',
  '/finance': 'Finance',
  '/fitness': 'Fitness',
  '/mood': 'Mood Journal',
  '/vault': 'Vault',
  '/insights': 'Insights',
  '/settings': 'Settings',
};

const Header: React.FC<HeaderProps> = ({ onOpenMenu }) => {
  const { user, logout, isPreview } = useAuth();
  const { request } = useApi();
  const location = useLocation();
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState<{ id: string; text: string; route: string; critical?: boolean }[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    request<PreviewDatabase>('dashboard/all')
      .then((res) => {
        if (!active || !res) return;
        const nextAlerts: { id: string; text: string; route: string; critical?: boolean }[] = [];
        const unpaid = (res.bills || []).filter((b) => !b.paid);
        unpaid.slice(0, 3).forEach((b) => {
          nextAlerts.push({
            id: `bill-${b._id}`,
            text: `Bill due: ${b.name} (₹${Number(b.amount).toLocaleString()})`,
            route: '/finance',
            critical: true,
          });
        });
        const pending = (res.tasks || []).filter((t) => !t.completed);
        pending.slice(0, 2).forEach((t) => {
          nextAlerts.push({
            id: `task-${t._id}`,
            text: `Pending task: ${t.text}`,
            route: '/tasks',
          });
        });
        setAlerts(nextAlerts);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [request, location.pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const pageTitle = routeTitles[location.pathname] || 'Overview';

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={18} strokeWidth={1.75} />
        </button>
          <div>
            <h1 className="page-heading">{pageTitle}</h1>
            <div className="date-time">
              <span className="time-mono">{format(currentTime, 'HH:mm')}</span>
              <span>{format(currentTime, 'EEE, d MMM')}</span>
            </div>
          </div>
      </div>

      <div className="global-controls" ref={panelRef}>
        {isPreview && (
          <span className="preview-pill" title="Data is stored locally in your browser">
            Browser Preview
          </span>
        )}

        <div className="notif-anchor">
          <button
            type="button"
            className="control-icon-wrapper"
            onClick={() => setNotifOpen((prev) => !prev)}
            title="Notifications"
            aria-label="Toggle notifications"
          >
            <Bell size={17} strokeWidth={1.75} />
            {alerts.length > 0 && <span className="notif-dot" aria-hidden="true" />}
          </button>

          {notifOpen && (
            <div className="notif-popover" role="dialog" aria-label="Notifications">
              <div className="notif-popover-header">
                <span>Reminders</span>
                <span className="mono-meta">{alerts.length}</span>
              </div>
              {alerts.length === 0 ? (
                <div className="notif-empty">
                  <CheckCircle2 size={16} strokeWidth={1.75} />
                  <span>No pending reminders</span>
                </div>
              ) : (
                <ul className="notif-list">
                  {alerts.map((a) => (
                    <li key={a.id}>
                      <button
                        type="button"
                        className="notif-item-btn"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate(a.route);
                        }}
                      >
                        <AlertCircle
                          size={15}
                          strokeWidth={1.75}
                          className={a.critical ? 'text-danger' : 'text-accent'}
                        />
                        <span>{a.text}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          className="control-icon-wrapper"
          onClick={logout}
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut size={17} strokeWidth={1.75} />
        </button>

        <div className="profile-pic" title={user?.name || 'User'}>
          {user?.name?.[0]?.toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  );
};

export default Header;
