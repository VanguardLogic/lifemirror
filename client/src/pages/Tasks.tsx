import React, { useEffect, useState, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Check, Flame, Plus, Trash2, X } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';
import { useApi } from '../services/api';
import type { PreviewHabit, PreviewTask } from '../services/previewStore';

function safeFormat(dateStr: string) {
  const parsed = parseISO(dateStr);
  return isValid(parsed) ? format(parsed, 'MMM d') : dateStr;
}

const Tasks: React.FC = () => {
  const { request } = useApi();

  const [tasks, setTasks] = useState<PreviewTask[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskDate, setNewTaskDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [newTaskPriority, setNewTaskPriority] = useState('medium');

  const [habits, setHabits] = useState<PreviewHabit[]>([]);
  const [habitName, setHabitName] = useState('');
  const [showHabitInput, setShowHabitInput] = useState(false);

  const fetchTasks = useCallback(async () => {
    try {
      const data = await request<PreviewTask[]>('tasks');
      if (data) setTasks(data);
    } catch (error) {
      console.error('Failed to fetch tasks', error);
    }
  }, [request]);

  const fetchHabits = useCallback(async () => {
    try {
      const data = await request<PreviewHabit[]>('habits');
      if (data) setHabits(data);
    } catch (error) {
      console.error('Failed to fetch habits', error);
    }
  }, [request]);

  useEffect(() => {
    let active = true;
    request<PreviewTask[]>('tasks')
      .then((data) => {
        if (active && data) setTasks(data);
      })
      .catch((error) => console.error('Failed to fetch tasks', error));
    request<PreviewHabit[]>('habits')
      .then((data) => {
        if (active && data) setHabits(data);
      })
      .catch((error) => console.error('Failed to fetch habits', error));
    return () => {
      active = false;
    };
  }, [request]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await request('tasks', {
        method: 'POST',
        body: JSON.stringify({
          text: newTaskText.trim(),
          date: newTaskDate,
          priority: newTaskPriority,
          type: newTaskPriority === 'meeting' ? 'meeting' : 'task',
        }),
      });
      setIsModalOpen(false);
      setNewTaskText('');
      fetchTasks();
    } catch (error) {
      console.error('Failed to add task', error);
    }
  };

  const toggleTask = async (id: string, currentStatus: boolean) => {
    setTasks((prev) => prev.map((t) => (t._id === id ? { ...t, completed: !currentStatus } : t)));
    try {
      await request(`tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ completed: !currentStatus }),
      });
    } catch (error) {
      console.error('Failed to update task', error);
      fetchTasks();
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await request(`tasks/${id}`, { method: 'DELETE' });
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (error) {
      console.error('Failed to delete task', error);
    }
  };

  const handleCreateHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitName.trim()) return;
    try {
      await request('habits', {
        method: 'POST',
        body: JSON.stringify({ name: habitName.trim() }),
      });
      setHabitName('');
      setShowHabitInput(false);
      fetchHabits();
    } catch (error) {
      console.error(error);
    }
  };

  const toggleHabitCheck = async (id: string) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    setHabits((prev) =>
      prev.map((h) => {
        if (h._id !== id) return h;
        const isDone = h.completedDates?.includes(today);
        return isDone
          ? {
              ...h,
              completedDates: h.completedDates.filter((d) => d !== today),
              streak: Math.max(0, h.streak - 1),
            }
          : {
              ...h,
              completedDates: [...(h.completedDates || []), today],
              streak: (h.streak || 0) + 1,
            };
      }),
    );

    try {
      await request(`habits/${id}/check`, {
        method: 'POST',
        body: JSON.stringify({ date: today }),
      });
      fetchHabits();
    } catch (error) {
      console.error(error);
      fetchHabits();
    }
  };

  const deleteHabit = async (id: string) => {
    try {
      await request(`habits/${id}`, { method: 'DELETE' });
      setHabits((prev) => prev.filter((h) => h._id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const upcomingTasks = tasks
    .filter((t) => !t.completed)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const calendarEvents = tasks.map((t) => ({
    id: t._id,
    title: t.text,
    date: t.date,
    color: t.completed ? '#e4e4e7' : t.priority === 'high' ? '#dc2626' : '#0f766e',
    textColor: t.completed ? '#71717a' : '#ffffff',
  }));

  return (
    <div className="tasks-layout">
      {isModalOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Add task">
          <div className="modal-dialog">
            <h3>New task</h3>
            <form onSubmit={handleAddTask}>
              <div className="modal-form-group">
                <label htmlFor="task-name">Task name</label>
                <input
                  id="task-name"
                  type="text"
                  required
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="Finish monthly report"
                />
              </div>
              <div className="modal-form-row">
                <div className="modal-form-group">
                  <label htmlFor="task-date">Due date</label>
                  <input
                    id="task-date"
                    type="date"
                    required
                    value={newTaskDate}
                    onChange={(e) => setNewTaskDate(e.target.value)}
                  />
                </div>
                <div className="modal-form-group">
                  <label htmlFor="task-priority">Priority</label>
                  <select
                    id="task-priority"
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value)}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="meeting">Meeting</option>
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card tasks-calendar-card">
        <div className="card-header">
          <h3>Task calendar</h3>
          <button type="button" className="btn-primary btn-sm" onClick={() => setIsModalOpen(true)}>
            <Plus size={15} strokeWidth={1.75} />
            <span>Add task</span>
          </button>
        </div>
        <div className="calendar-wrap fc-theme-standard">
          <FullCalendar
            plugins={[dayGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,dayGridWeek',
            }}
            height="auto"
            dayMaxEvents={2}
            events={calendarEvents}
          />
        </div>
      </div>

      <div className="tasks-side-col">
        <div className="card">
          <div className="card-header">
            <h3>Daily habits</h3>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setShowHabitInput((prev) => !prev)}
              aria-label="Add habit"
            >
              <Plus size={16} strokeWidth={1.75} />
            </button>
          </div>

          {showHabitInput && (
            <form onSubmit={handleCreateHabit} className="inline-add-form">
              <input
                type="text"
                value={habitName}
                onChange={(e) => setHabitName(e.target.value)}
                placeholder="Habit name"
                aria-label="Habit name"
              />
              <button type="submit" className="btn-primary btn-sm">
                Add
              </button>
            </form>
          )}

          <ul className="habit-list">
            {habits.map((habit) => {
              const today = format(new Date(), 'yyyy-MM-dd');
              const isDone = habit.completedDates?.includes(today);
              return (
                <li key={habit._id} className="habit-row">
                  <button
                    type="button"
                    className={`habit-check ${isDone ? 'checked' : ''}`}
                    onClick={() => toggleHabitCheck(habit._id)}
                    aria-label={`Toggle ${habit.name}`}
                  >
                    {isDone && <Check size={12} strokeWidth={2.25} />}
                  </button>
                  <span className="habit-name">{habit.name}</span>
                  <span className="habit-streak tabular-nums">
                    <Flame size={13} strokeWidth={1.75} />
                    {habit.streak}
                  </span>
                  <button
                    type="button"
                    className="icon-btn subtle"
                    onClick={() => deleteHabit(habit._id)}
                    aria-label={`Delete ${habit.name}`}
                  >
                    <X size={14} strokeWidth={1.75} />
                  </button>
                </li>
              );
            })}
            {habits.length === 0 && <li className="empty-state">No habits tracked</li>}
          </ul>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Upcoming deadlines</h3>
            <span className="mono-meta">{upcomingTasks.length}</span>
          </div>
          <ul className="task-list-compact">
            {upcomingTasks.slice(0, 8).map((task) => (
              <li key={task._id} className="task-row-compact">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task._id, task.completed)}
                  aria-label={`Complete ${task.text}`}
                />
                <div className="task-row-info">
                  <span className="task-row-title">{task.text}</span>
                  <span className="task-row-meta">
                    {safeFormat(task.date)} · {task.priority}
                  </span>
                </div>
                <button
                  type="button"
                  className="icon-btn subtle danger-hover"
                  onClick={() => deleteTask(task._id)}
                  aria-label={`Delete ${task.text}`}
                >
                  <Trash2 size={14} strokeWidth={1.75} />
                </button>
              </li>
            ))}
            {upcomingTasks.length === 0 && <li className="empty-state">No upcoming tasks</li>}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Tasks;
