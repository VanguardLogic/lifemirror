import { format, subDays, addDays } from 'date-fns';

const STORAGE_KEY = 'lifemirror_preview_data_v1';

export interface PreviewTask {
  _id: string;
  text: string;
  date: string;
  priority: 'low' | 'medium' | 'high' | 'meeting' | 'holiday';
  completed: boolean;
  type: 'task' | 'meeting' | 'holiday';
}

export interface PreviewHabit {
  _id: string;
  name: string;
  streak: number;
  completedDates: string[];
}

export interface PreviewBill {
  _id: string;
  name: string;
  amount: number;
  dueDate: string;
  frequency: 'monthly' | 'quarterly' | 'annually' | 'one-time';
  category: string;
  paid: boolean;
  paymentLink?: string;
}

export interface PreviewSavingsGoal {
  _id: string;
  name: string;
  currentAmount: number;
  targetAmount: number;
  deadline?: string;
}

export interface PreviewAsset {
  _id: string;
  name: string;
  type: 'password' | 'link' | 'credential' | 'note';
  username?: string;
  password?: string;
  url?: string;
  category: string;
}

export interface PreviewFitnessLog {
  _id: string;
  date: string;
  time: string;
  type: 'steps' | 'workout' | 'sleep' | 'calories_out' | 'water_intake' | 'weight';
  value: number;
  unit: string;
}

export interface PreviewMoodLog {
  _id: string;
  date: string;
  mood: number;
  note: string;
  stress: number;
  isFinal: boolean;
}

export interface PreviewDatabase {
  tasks: PreviewTask[];
  habits: PreviewHabit[];
  bills: PreviewBill[];
  savings: PreviewSavingsGoal[];
  assets: PreviewAsset[];
  fitnessLogs: PreviewFitnessLog[];
  moodLogs: PreviewMoodLog[];
}

function dayStr(offset: number): string {
  const base = new Date();
  const target = offset >= 0 ? subDays(base, offset) : addDays(base, Math.abs(offset));
  return format(target, 'yyyy-MM-dd');
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createSeedData(): PreviewDatabase {
  const fitnessLogs: PreviewFitnessLog[] = [];
  const moodLogs: PreviewMoodLog[] = [];

  const stepSeries = [8420, 6890, 9310, 7450, 10240, 11380, 7850];
  const calSeries = [2080, 1920, 2210, 1990, 2340, 2410, 2120];
  const sleepSeries = [7.5, 6.8, 7.2, 7.0, 8.1, 8.4, 7.6];
  const moodSeries = [3, 2, 3, 3, 4, 4, 3];
  const stressSeries = [42, 64, 48, 52, 31, 26, 38];
  const notes = [
    'Focused morning block on architecture review',
    'Longer sprint planning session, took an evening walk',
    'Consistent pace across engineering and workout tasks',
    'Cleared backlog items before noon',
    'Wrapped week ahead of schedule',
    'Morning run and quiet reading afternoon',
    'Steady start to the week with clear priorities',
  ];

  for (let i = 6; i >= 0; i--) {
    const date = dayStr(i);
    const idx = 6 - i;
    fitnessLogs.push(
      { _id: uid('fit'), date, time: '09:15', type: 'steps', value: stepSeries[idx], unit: 'steps' },
      { _id: uid('fit'), date, time: '18:30', type: 'calories_out', value: calSeries[idx], unit: 'kcal' },
      { _id: uid('fit'), date, time: '23:00', type: 'sleep', value: sleepSeries[idx], unit: 'hours' },
      { _id: uid('fit'), date, time: '14:00', type: 'water_intake', value: 1500, unit: 'ml' },
    );
    if (i % 2 === 0) {
      fitnessLogs.push({ _id: uid('fit'), date, time: '17:45', type: 'workout', value: 45, unit: 'mins' });
    }
    moodLogs.push({
      _id: uid('mood'),
      date,
      mood: moodSeries[idx],
      stress: stressSeries[idx],
      note: notes[idx],
      isFinal: true,
    });
  }

  fitnessLogs.push({ _id: uid('fit'), date: dayStr(1), time: '07:30', type: 'weight', value: 71.4, unit: 'kg' });

  fitnessLogs.sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  moodLogs.sort((a, b) => b.date.localeCompare(a.date));

  return {
    tasks: [
      { _id: uid('task'), text: 'Finalize Q4 sprint roadmap', date: dayStr(0), priority: 'high', completed: false, type: 'task' },
      { _id: uid('task'), text: 'Review monthly subscription ledger', date: dayStr(-1), priority: 'medium', completed: false, type: 'task' },
      { _id: uid('task'), text: 'Design sync with product team', date: dayStr(-2), priority: 'meeting', completed: false, type: 'meeting' },
      { _id: uid('task'), text: 'Update backup encryption keys', date: dayStr(1), priority: 'high', completed: true, type: 'task' },
      { _id: uid('task'), text: '45-minute strength session', date: dayStr(0), priority: 'medium', completed: true, type: 'task' },
      { _id: uid('task'), text: 'Order replacement desk lamp', date: dayStr(-4), priority: 'low', completed: false, type: 'task' },
    ],
    habits: [
      { _id: uid('hab'), name: '2L Water Intake', streak: 6, completedDates: [dayStr(1), dayStr(2), dayStr(3), dayStr(4), dayStr(5), dayStr(6)] },
      { _id: uid('hab'), name: '30m Deep Reading', streak: 4, completedDates: [dayStr(0), dayStr(1), dayStr(2), dayStr(3)] },
      { _id: uid('hab'), name: 'Evening Screen Curfew', streak: 3, completedDates: [dayStr(1), dayStr(2), dayStr(3)] },
    ],
    bills: [
      { _id: uid('bill'), name: 'Cloud Hosting (VPS)', amount: 850, dueDate: dayStr(-2), frequency: 'monthly', category: 'Utility', paid: false },
      { _id: uid('bill'), name: 'Fiber Broadband', amount: 999, dueDate: dayStr(-5), frequency: 'monthly', category: 'Utility', paid: false },
      { _id: uid('bill'), name: 'Music Streaming', amount: 129, dueDate: dayStr(3), frequency: 'monthly', category: 'Subscription', paid: true },
      { _id: uid('bill'), name: 'Gym Membership', amount: 1800, dueDate: dayStr(-10), frequency: 'monthly', category: 'Other', paid: true },
    ],
    savings: [
      { _id: uid('sav'), name: 'Emergency Reserve', currentAmount: 42000, targetAmount: 75000, deadline: dayStr(-120) },
      { _id: uid('sav'), name: 'Workstation Upgrade', currentAmount: 18500, targetAmount: 35000, deadline: dayStr(-60) },
    ],
    assets: [
      { _id: uid('ast'), name: 'VanguardLogic GitHub', type: 'link', category: 'Work', url: 'https://github.com/VanguardLogic' },
      { _id: uid('ast'), name: 'Personal Cloud Console', type: 'password', category: 'Work', url: 'https://console.cloud.example', username: 'kuber@vanguardlogic.dev', password: 'demo-preview-key' },
      { _id: uid('ast'), name: 'Design System Tokens', type: 'note', category: 'Work' },
      { _id: uid('ast'), name: 'Index Fund Portal', type: 'link', category: 'Finance', url: 'https://portal.example.in' },
      { _id: uid('ast'), name: 'Training Split Notes', type: 'note', category: 'Other' },
    ],
    fitnessLogs,
    moodLogs,
  };
}

function loadDb(): PreviewDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PreviewDatabase;
      if (parsed && Array.isArray(parsed.tasks) && Array.isArray(parsed.bills)) {
        return parsed;
      }
    }
  } catch {
    // Fall through to seed
  }
  const seeded = createSeedData();
  saveDb(seeded);
  return seeded;
}

function saveDb(db: PreviewDatabase): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function resetPreviewData(): PreviewDatabase {
  const seeded = createSeedData();
  saveDb(seeded);
  return seeded;
}

export function exportPreviewData(): PreviewDatabase {
  return loadDb();
}

export async function handlePreviewRequest(endpoint: string, options: RequestInit = {}): Promise<unknown> {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? (JSON.parse(String(options.body)) as Record<string, unknown>) : {};
  const db = loadDb();
  const cleanEndpoint = endpoint.replace(/^\/+/, '');
  const parts = cleanEndpoint.split('/');

  if (cleanEndpoint === 'dashboard/all' && method === 'GET') {
    return db;
  }

  if (parts[0] === 'tasks') {
    if (method === 'GET') return db.tasks;
    if (method === 'POST') {
      const task: PreviewTask = {
        _id: uid('task'),
        text: String(body.text || 'Untitled task'),
        date: String(body.date || dayStr(0)),
        priority: (body.priority as PreviewTask['priority']) || 'medium',
        type: (body.type as PreviewTask['type']) || 'task',
        completed: Boolean(body.completed),
      };
      db.tasks.unshift(task);
      saveDb(db);
      return { message: 'Task created', task };
    }
    if (method === 'PUT' && parts[1]) {
      const idx = db.tasks.findIndex((t) => t._id === parts[1]);
      if (idx === -1) throw new Error('Task not found');
      db.tasks[idx] = { ...db.tasks[idx], ...(body as Partial<PreviewTask>) };
      saveDb(db);
      return db.tasks[idx];
    }
    if (method === 'DELETE' && parts[1]) {
      db.tasks = db.tasks.filter((t) => t._id !== parts[1]);
      saveDb(db);
      return { message: 'Task deleted' };
    }
  }

  if (parts[0] === 'habits') {
    if (method === 'GET') return db.habits;
    if (method === 'POST' && parts[1] && parts[2] === 'check') {
      const habit = db.habits.find((h) => h._id === parts[1]);
      if (!habit) throw new Error('Habit not found');
      const date = String(body.date || dayStr(0));
      const exists = habit.completedDates.includes(date);
      if (exists) {
        habit.completedDates = habit.completedDates.filter((d) => d !== date);
        habit.streak = Math.max(0, habit.streak - 1);
      } else {
        habit.completedDates.push(date);
        habit.streak += 1;
      }
      saveDb(db);
      return habit;
    }
    if (method === 'POST') {
      const habit: PreviewHabit = {
        _id: uid('hab'),
        name: String(body.name || 'New habit'),
        streak: 0,
        completedDates: [],
      };
      db.habits.unshift(habit);
      saveDb(db);
      return habit;
    }
    if (method === 'DELETE' && parts[1]) {
      db.habits = db.habits.filter((h) => h._id !== parts[1]);
      saveDb(db);
      return { message: 'Habit deleted' };
    }
  }

  if (parts[0] === 'bills') {
    if (method === 'GET') return db.bills;
    if (method === 'POST') {
      const bill: PreviewBill = {
        _id: uid('bill'),
        name: String(body.name || 'New bill'),
        amount: Number(body.amount) || 0,
        dueDate: String(body.dueDate || dayStr(0)),
        frequency: (body.frequency as PreviewBill['frequency']) || 'monthly',
        category: String(body.category || 'Other'),
        paid: Boolean(body.paid),
      };
      db.bills.unshift(bill);
      saveDb(db);
      return { message: 'Bill created', bill };
    }
    if (method === 'PUT' && parts[1]) {
      const idx = db.bills.findIndex((b) => b._id === parts[1]);
      if (idx === -1) throw new Error('Bill not found');
      db.bills[idx] = { ...db.bills[idx], ...(body as Partial<PreviewBill>) };
      saveDb(db);
      return db.bills[idx];
    }
    if (method === 'DELETE' && parts[1]) {
      db.bills = db.bills.filter((b) => b._id !== parts[1]);
      saveDb(db);
      return { message: 'Bill deleted' };
    }
  }

  if (parts[0] === 'savings') {
    if (method === 'GET') return db.savings;
    if (method === 'POST') {
      const goal: PreviewSavingsGoal = {
        _id: uid('sav'),
        name: String(body.name || 'Savings goal'),
        currentAmount: 0,
        targetAmount: Number(body.targetAmount) || 1000,
        deadline: body.deadline ? String(body.deadline) : undefined,
      };
      db.savings.unshift(goal);
      saveDb(db);
      return goal;
    }
    if (method === 'PUT' && parts[1] && parts[2] === 'add') {
      const goal = db.savings.find((g) => g._id === parts[1]);
      if (!goal) throw new Error('Goal not found');
      goal.currentAmount += Number(body.amount) || 0;
      saveDb(db);
      return goal;
    }
    if (method === 'DELETE' && parts[1]) {
      db.savings = db.savings.filter((g) => g._id !== parts[1]);
      saveDb(db);
      return { message: 'Goal deleted' };
    }
  }

  if (parts[0] === 'fitness-logs') {
    if (method === 'GET') return db.fitnessLogs;
    if (method === 'POST') {
      const log: PreviewFitnessLog = {
        _id: uid('fit'),
        date: String(body.date || dayStr(0)),
        time: String(body.time || format(new Date(), 'HH:mm')),
        type: (body.type as PreviewFitnessLog['type']) || 'steps',
        value: Number(body.value) || 0,
        unit: String(body.unit || ''),
      };
      db.fitnessLogs.unshift(log);
      saveDb(db);
      return { message: 'Log created', log };
    }
  }

  if (parts[0] === 'mood-logs') {
    if (method === 'GET') return db.moodLogs;
    if (method === 'POST') {
      const date = String(body.date || dayStr(0));
      const existing = db.moodLogs.find((m) => m.date === date);
      if (existing) {
        existing.mood = Number(body.mood);
        existing.note = String(body.note || '');
        existing.stress = Number(body.stress);
        existing.isFinal = true;
        saveDb(db);
        return existing;
      }
      const created: PreviewMoodLog = {
        _id: uid('mood'),
        date,
        mood: Number(body.mood),
        note: String(body.note || ''),
        stress: Number(body.stress),
        isFinal: true,
      };
      db.moodLogs.unshift(created);
      saveDb(db);
      return created;
    }
  }

  if (parts[0] === 'assets') {
    if (method === 'GET') return db.assets;
    if (method === 'POST') {
      const asset: PreviewAsset = {
        _id: uid('ast'),
        name: String(body.name || 'Vault item'),
        type: (body.type as PreviewAsset['type']) || 'link',
        category: String(body.category || 'Other'),
        username: body.username ? String(body.username) : undefined,
        password: body.password ? String(body.password) : undefined,
        url: body.url ? String(body.url) : undefined,
      };
      db.assets.unshift(asset);
      saveDb(db);
      return { message: 'Asset created', asset };
    }
    if (method === 'DELETE' && parts[1]) {
      db.assets = db.assets.filter((a) => a._id !== parts[1]);
      saveDb(db);
      return { message: 'Asset deleted' };
    }
  }

  throw new Error(`Unsupported preview endpoint: ${method} ${endpoint}`);
}
