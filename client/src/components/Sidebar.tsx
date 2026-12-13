import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  CheckSquare,
  CreditCard,
  HeartPulse,
  Smile,
  Lock,
  LineChart,
  Settings,
  X,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutGrid, end: true },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/finance', label: 'Finance', icon: CreditCard },
  { to: '/fitness', label: 'Fitness', icon: HeartPulse },
  { to: '/mood', label: 'Mood', icon: Smile },
  { to: '/vault', label: 'Vault', icon: Lock },
  { to: '/insights', label: 'Insights', icon: LineChart },
];

const mobileQuickItems = navItems.slice(0, 5);

const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} aria-hidden="true" />}

      <aside className={`sidebar ${mobileOpen ? 'is-open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-top">
          <div className="sidebar-brand">
            <span className="sidebar-logo" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="2.2" />
                <line x1="8" y1="15" x2="15" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            <span className="sidebar-wordmark">LifeMirror</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onCloseMobile}
            aria-label="Close menu"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <div className="sidebar-group">
          <div className="sidebar-group-label">Workspace</div>
          <ul className="sidebar-menu">
            {navItems.map(({ to, label, icon: NavIcon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={onCloseMobile}
                  className={({ isActive }) => `menu-item ${isActive ? 'active' : ''}`}
                >
                  <span className="menu-item-icon">
                    <NavIcon size={17} strokeWidth={1.75} />
                  </span>
                  <span className="menu-item-label">{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="sidebar-footer">
          <NavLink
            to="/settings"
            onClick={onCloseMobile}
            className={({ isActive }) => `menu-item ${isActive ? 'active' : ''}`}
          >
            <span className="menu-item-icon">
              <Settings size={17} strokeWidth={1.75} />
            </span>
            <span className="menu-item-label">Settings</span>
          </NavLink>
        </div>
      </aside>

      <nav className="mobile-bottom-nav" aria-label="Quick navigation">
        {mobileQuickItems.map(({ to, label, icon: NavIcon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `mobile-bottom-item ${isActive ? 'active' : ''}`}
          >
            <NavIcon size={18} strokeWidth={1.75} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
};

export default Sidebar;
