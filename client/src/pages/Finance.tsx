import React, { useEffect, useState, useCallback } from 'react';
import { CreditCard, Plus, RefreshCw, Trash2, TrendingUp } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';
import { useApi } from '../services/api';
import type { PreviewBill, PreviewSavingsGoal } from '../services/previewStore';

function safeFormatDate(value?: string, fmt = 'd MMM yyyy'): string {
  if (!value) return 'No date';
  const parsed = parseISO(value);
  return isValid(parsed) ? format(parsed, fmt) : value;
}

const Finance: React.FC = () => {
  const { request } = useApi();

  const [bills, setBills] = useState<PreviewBill[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [frequency, setFrequency] = useState('monthly');
  const [category, setCategory] = useState('Subscription');

  const [goals, setGoals] = useState<PreviewSavingsGoal[]>([]);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');

  const [fundGoal, setFundGoal] = useState<PreviewSavingsGoal | null>(null);
  const [fundAmount, setFundAmount] = useState('');

  const fetchBills = useCallback(async () => {
    try {
      const data = await request<PreviewBill[]>('bills');
      if (data) setBills(data);
    } catch (error) {
      console.error('Failed to fetch bills', error);
    }
  }, [request]);

  const fetchGoals = useCallback(async () => {
    try {
      const data = await request<PreviewSavingsGoal[]>('savings');
      if (data) setGoals(data);
    } catch (error) {
      console.error('Failed to fetch goals', error);
    }
  }, [request]);

  useEffect(() => {
    let active = true;
    request<PreviewBill[]>('bills')
      .then((data) => {
        if (active && data) setBills(data);
      })
      .catch((error) => console.error('Failed to fetch bills', error));
    request<PreviewSavingsGoal[]>('savings')
      .then((data) => {
        if (active && data) setGoals(data);
      })
      .catch((error) => console.error('Failed to fetch goals', error));
    return () => {
      active = false;
    };
  }, [request]);

  const handleAddBill = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await request('bills', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          amount: Number(amount),
          dueDate,
          frequency,
          category,
        }),
      });
      setIsModalOpen(false);
      setName('');
      setAmount('');
      fetchBills();
    } catch (error) {
      console.error('Failed to add bill', error);
    }
  };

  const togglePaid = async (id: string, currentStatus: boolean) => {
    setBills((prev) => prev.map((b) => (b._id === id ? { ...b, paid: !currentStatus } : b)));
    try {
      await request(`bills/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ paid: !currentStatus }),
      });
    } catch {
      fetchBills();
    }
  };

  const deleteBill = async (id: string) => {
    try {
      await request(`bills/${id}`, { method: 'DELETE' });
      setBills((prev) => prev.filter((b) => b._id !== id));
    } catch (error) {
      console.error('Failed to delete', error);
    }
  };

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await request('savings', {
        method: 'POST',
        body: JSON.stringify({
          name: goalName.trim(),
          targetAmount: Number(goalTarget),
          deadline: goalDeadline,
        }),
      });
      setShowGoalModal(false);
      setGoalName('');
      setGoalTarget('');
      setGoalDeadline('');
      fetchGoals();
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddFundsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fundGoal || !fundAmount) return;
    try {
      await request(`savings/${fundGoal._id}/add`, {
        method: 'PUT',
        body: JSON.stringify({ amount: Number(fundAmount) }),
      });
      setFundGoal(null);
      setFundAmount('');
      fetchGoals();
    } catch (error) {
      console.error(error);
    }
  };

  const deleteGoal = async (id: string) => {
    try {
      await request(`savings/${id}`, { method: 'DELETE' });
      setGoals((prev) => prev.filter((g) => g._id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const totalDue = bills.filter((b) => !b.paid).reduce((acc, curr) => acc + Number(curr.amount), 0);
  const monthlySubs = bills
    .filter((b) => b.frequency === 'monthly')
    .reduce((acc, curr) => acc + Number(curr.amount), 0);

  return (
    <div className="page-grid">
      {showGoalModal && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Create savings goal">
          <div className="modal-dialog">
            <h3>New savings goal</h3>
            <form onSubmit={handleAddGoal}>
              <div className="modal-form-group">
                <label htmlFor="goal-name">Goal name</label>
                <input
                  id="goal-name"
                  type="text"
                  required
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  placeholder="Emergency reserve"
                />
              </div>
              <div className="modal-form-row">
                <div className="modal-form-group">
                  <label htmlFor="goal-target">Target amount (₹)</label>
                  <input
                    id="goal-target"
                    type="number"
                    min="1"
                    required
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                  />
                </div>
                <div className="modal-form-group">
                  <label htmlFor="goal-deadline">Deadline</label>
                  <input
                    id="goal-deadline"
                    type="date"
                    value={goalDeadline}
                    onChange={(e) => setGoalDeadline(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowGoalModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {fundGoal && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Add funds">
          <div className="modal-dialog">
            <h3>Add funds to {fundGoal.name}</h3>
            <form onSubmit={handleAddFundsSubmit}>
              <div className="modal-form-group">
                <label htmlFor="fund-amount">Amount (₹)</label>
                <input
                  id="fund-amount"
                  type="number"
                  min="1"
                  required
                  value={fundAmount}
                  onChange={(e) => setFundAmount(e.target.value)}
                  placeholder="2500"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setFundGoal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Add funds
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Add bill">
          <div className="modal-dialog">
            <h3>Add bill or subscription</h3>
            <form onSubmit={handleAddBill}>
              <div className="modal-form-group">
                <label htmlFor="bill-name">Name</label>
                <input
                  id="bill-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Broadband"
                />
              </div>
              <div className="modal-form-row">
                <div className="modal-form-group">
                  <label htmlFor="bill-amount">Amount (₹)</label>
                  <input
                    id="bill-amount"
                    type="number"
                    min="1"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
                <div className="modal-form-group">
                  <label htmlFor="bill-due">Due date</label>
                  <input
                    id="bill-due"
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-form-row">
                <div className="modal-form-group">
                  <label htmlFor="bill-freq">Frequency</label>
                  <select id="bill-freq" value={frequency} onChange={(e) => setFrequency(e.target.value)}>
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="annually">Annually</option>
                    <option value="one-time">One-time</option>
                  </select>
                </div>
                <div className="modal-form-group">
                  <label htmlFor="bill-cat">Category</label>
                  <select id="bill-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="Subscription">Subscription</option>
                    <option value="Utility">Utility</option>
                    <option value="Rent">Rent</option>
                    <option value="Loan">Loan</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Add bill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card kpi-card">
        <div className="card-header">
          <h3>Total due</h3>
          <CreditCard size={17} strokeWidth={1.75} className="icon-muted" />
        </div>
        <p className="kpi-value tabular-nums">₹{totalDue.toLocaleString()}</p>
        <p className="kpi-label">Outstanding payments</p>
      </div>

      <div className="card kpi-card">
        <div className="card-header">
          <h3>Monthly recurring</h3>
          <RefreshCw size={17} strokeWidth={1.75} className="icon-muted" />
        </div>
        <p className="kpi-value tabular-nums">₹{monthlySubs.toLocaleString()}</p>
        <p className="kpi-label">Scheduled monthly commitments</p>
      </div>

      <div className="card kpi-card">
        <div className="card-header">
          <h3>Bill status</h3>
          <TrendingUp size={17} strokeWidth={1.75} className="icon-muted" />
        </div>
        <p className="kpi-value">{totalDue === 0 ? 'Clear' : 'Active'}</p>
        <p className="kpi-label">{totalDue === 0 ? 'All bills paid' : 'Dues scheduled'}</p>
      </div>

      <div className="card span-all">
        <div className="card-header">
          <h3>Savings goals</h3>
          <button type="button" className="btn-primary btn-sm" onClick={() => setShowGoalModal(true)}>
            <Plus size={15} strokeWidth={1.75} />
            <span>New goal</span>
          </button>
        </div>
        <div className="goals-grid">
          {goals.map((goal) => {
            const progress = Math.min(100, (goal.currentAmount / Math.max(1, goal.targetAmount)) * 100);
            return (
              <div key={goal._id} className="goal-card">
                <div className="goal-card-top">
                  <h4>{goal.name}</h4>
                  <button
                    type="button"
                    className="icon-btn subtle danger-hover"
                    onClick={() => deleteGoal(goal._id)}
                    aria-label={`Delete ${goal.name}`}
                  >
                    <Trash2 size={14} strokeWidth={1.75} />
                  </button>
                </div>
                <div className="goal-amount tabular-nums">
                  ₹{Number(goal.currentAmount).toLocaleString()}
                  <span> / ₹{Number(goal.targetAmount).toLocaleString()}</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <div className="goal-card-footer">
                  <span className="mono-meta">
                    {goal.deadline ? `By ${safeFormatDate(goal.deadline, 'MMM yyyy')}` : 'Open target'}
                  </span>
                  <button
                    type="button"
                    className="btn-secondary btn-xs"
                    onClick={() => {
                      setFundGoal(goal);
                      setFundAmount('');
                    }}
                  >
                    Add funds
                  </button>
                </div>
              </div>
            );
          })}
          {goals.length === 0 && <p className="empty-state">No savings goals yet</p>}
        </div>
      </div>

      <div className="card span-all">
        <div className="card-header">
          <h3>Bills &amp; subscriptions</h3>
          <button type="button" className="btn-primary btn-sm" onClick={() => setIsModalOpen(true)}>
            <Plus size={15} strokeWidth={1.75} />
            <span>Add bill</span>
          </button>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Amount</th>
                <th>Due date</th>
                <th>Frequency</th>
                <th>Status</th>
                <th className="align-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((bill) => (
                <tr key={bill._id}>
                  <td>
                    <div className="table-primary">{bill.name}</div>
                    <div className="table-sub">{bill.category}</div>
                  </td>
                  <td className="tabular-nums">₹{Number(bill.amount).toLocaleString()}</td>
                  <td className="mono-meta">{safeFormatDate(bill.dueDate)}</td>
                  <td style={{ textTransform: 'capitalize' }}>{bill.frequency}</td>
                  <td>
                    <span className={`status-badge ${bill.paid ? 'paid' : 'due'}`}>
                      {bill.paid ? 'Paid' : 'Due'}
                    </span>
                  </td>
                  <td className="align-right">
                    <div className="table-actions">
                      <button
                        type="button"
                        className={bill.paid ? 'btn-secondary btn-xs' : 'btn-primary btn-xs'}
                        onClick={() => togglePaid(bill._id, bill.paid)}
                      >
                        {bill.paid ? 'Undo' : 'Mark paid'}
                      </button>
                      <button
                        type="button"
                        className="icon-btn subtle danger-hover"
                        onClick={() => deleteBill(bill._id)}
                        aria-label={`Delete ${bill.name}`}
                      >
                        <Trash2 size={15} strokeWidth={1.75} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {bills.length === 0 && <p className="empty-state">No bills added yet</p>}
      </div>
    </div>
  );
};

export default Finance;
