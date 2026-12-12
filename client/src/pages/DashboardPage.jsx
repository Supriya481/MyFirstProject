import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Circle,
  ClipboardList,
  Clock3,
  FolderKanban,
  LogOut,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { apiRequest } from "../api/client.js";
import DeleteDialog from "../components/DeleteDialog.jsx";
import TaskCard from "../components/TaskCard.jsx";
import TaskForm from "../components/TaskForm.jsx";
import Toast from "../components/Toast.jsx";

const EMPTY_STATS = {
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
};

function greetingName(email) {
  return email?.split("@")[0]?.split(/[._-]/)[0] || "there";
}

export default function DashboardPage() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (statusFilter) params.set("status", statusFilter);
    if (priorityFilter) params.set("priority", priorityFilter);
    return params.toString();
  }, [search, statusFilter, priorityFilter]);

  const handleExpiredSession = useCallback(() => {
    logout();
    navigate("/login", { replace: true });
  }, [logout, navigate]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const taskPath = query ? `/api/tasks?${query}` : "/api/tasks";
      const [taskResult, statsResult] = await Promise.all([
        apiRequest(taskPath, { token }),
        apiRequest("/api/tasks/stats", { token }),
      ]);
      setTasks(taskResult.tasks);
      setStats(statsResult.stats);
    } catch (requestError) {
      if (requestError.status === 401) {
        handleExpiredSession();
        return;
      }
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [handleExpiredSession, query, token]);

  useEffect(() => {
    const timer = window.setTimeout(loadDashboard, 220);
    return () => window.clearTimeout(timer);
  }, [loadDashboard]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  async function saveTask(values) {
    setSaving(true);
    setError("");
    try {
      if (taskToEdit) {
        await apiRequest(`/api/tasks/${taskToEdit._id}`, {
          method: "PATCH",
          token,
          body: values,
        });
        setToast("Your task has been updated.");
      } else {
        await apiRequest("/api/tasks", { method: "POST", token, body: values });
        setToast("A new task is on your list.");
      }
      setTaskToEdit(null);
      await loadDashboard();
    } catch (requestError) {
      if (requestError.status === 401) handleExpiredSession();
      else setError(requestError.message);
      throw requestError;
    } finally {
      setSaving(false);
    }
  }

  async function deleteTask() {
    if (!taskToDelete) return;
    setSaving(true);
    try {
      await apiRequest(`/api/tasks/${taskToDelete._id}`, {
        method: "DELETE",
        token,
      });
      setTaskToDelete(null);
      setToast("Task deleted.");
      await loadDashboard();
    } catch (requestError) {
      if (requestError.status === 401) handleExpiredSession();
      else setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function updateTaskStatus(task, status) {
    try {
      await apiRequest(`/api/tasks/${task._id}`, {
        method: "PATCH",
        token,
        body: { status },
      });
      setToast(status === "Completed" ? "Task completed. Nice work!" : "Task status updated.");
      await loadDashboard();
    } catch (requestError) {
      if (requestError.status === 401) handleExpiredSession();
      else setError(requestError.message);
    }
  }

  const progress = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;
  const hasFilters = Boolean(search || statusFilter || priorityFilter);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Taskflow dashboard">
          <span className="brand-mark"><CheckCircle2 size={21} /></span>
          <span>taskflow</span>
        </a>
        <span className="sidebar-label">WORKSPACE</span>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <a className="nav-item nav-item-active" href="#tasks">
            <FolderKanban size={18} /> My tasks
          </a>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-icon"><Sparkles size={16} /></span>
            <strong>Keep your momentum</strong>
            <span>Small steps add up to big progress.</span>
          </div>
          <button
            className="profile-button"
            onClick={() => {
              logout();
              navigate("/login", { replace: true });
            }}
            type="button"
          >
            <span className="avatar">{user?.email?.charAt(0).toUpperCase() || "U"}</span>
            <span className="profile-copy"><strong>{user?.email || "Your account"}</strong><small>Personal workspace</small></span>
            <LogOut aria-label="Log out" size={17} />
          </button>
        </div>
      </aside>

      <main className="main-content" id="tasks">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span className="breadcrumb-separator">/</span><strong>My tasks</strong></div>
          <button className="mobile-logout" onClick={handleExpiredSession} type="button" aria-label="Log out">
            <LogOut size={18} />
          </button>
        </header>

        <section className="dashboard-content">
          <div className="welcome-row">
            <div>
              <span className="section-eyebrow">YOUR OVERVIEW</span>
              <h1>Good to see you, {greetingName(user?.email)} <span className="wave">✦</span></h1>
              <p>Here&apos;s what&apos;s happening with your tasks today.</p>
            </div>
            <button className="button button-primary add-task-button" onClick={() => setTaskToEdit(false)} type="button">
              <Plus size={18} /> New task
            </button>
          </div>

          <section aria-label="Task statistics" className="stats-grid">
            <StatCard label="Total tasks" value={stats.total} icon={<ClipboardList size={19} />} tone="violet" />
            <StatCard label="Pending" value={stats.pending} icon={<Circle size={19} />} tone="amber" />
            <StatCard label="In progress" value={stats.inProgress} icon={<Clock3 size={19} />} tone="blue" />
            <StatCard label="Completed" value={stats.completed} icon={<CheckCircle2 size={19} />} tone="green" />
          </section>

          <section className="progress-panel" aria-label="Task completion progress">
            <div className="progress-copy">
              <div className="progress-title"><span className="progress-icon"><Check size={16} /></span><strong>Your progress</strong></div>
              <span className="progress-subtitle">{stats.completed} of {stats.total} tasks completed</span>
            </div>
            <div className="progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100" aria-label="Completed tasks">
              <span style={{ width: `${progress}%` }} />
            </div>
            <strong className="progress-percent">{progress}%</strong>
          </section>

          <section className="tasks-section">
            <div className="tasks-heading">
              <div><h2>Your tasks</h2><p>Keep the important things moving.</p></div>
              <button className="button button-primary mobile-add-button" onClick={() => setTaskToEdit(false)} type="button"><Plus size={17} /> New task</button>
            </div>
            <div className="filter-toolbar">
              <label className="search-field">
                <Search size={18} />
                <input aria-label="Search tasks" onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks..." value={search} />
                {search && <button aria-label="Clear search" onClick={() => setSearch("")} type="button"><X size={15} /></button>}
              </label>
              <select aria-label="Filter by status" onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
                <option value="">All statuses</option>
                <option>Pending</option><option>In Progress</option><option>Completed</option>
              </select>
              <select aria-label="Filter by priority" onChange={(event) => setPriorityFilter(event.target.value)} value={priorityFilter}>
                <option value="">All priorities</option>
                <option>Low</option><option>Medium</option><option>High</option>
              </select>
            </div>

            {error && (
              <div className="error-banner" role="alert">
                <AlertCircle size={18} /><span>{error}</span>
                <button onClick={loadDashboard} type="button">Retry</button>
              </div>
            )}

            {loading ? (
              <div className="loading-state" role="status"><span className="spinner" />Loading your tasks…</div>
            ) : tasks.length ? (
              <div className="task-list">
                {tasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    onDelete={() => setTaskToDelete(task)}
                    onEdit={() => setTaskToEdit(task)}
                    onStatusChange={(status) => updateTaskStatus(task, status)}
                    task={task}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-icon"><ClipboardList size={24} /></span>
                <h3>{hasFilters ? "No matching tasks" : "Your task list is clear"}</h3>
                <p>{hasFilters ? "Try changing your search or filters." : "Create a task to get your day moving."}</p>
                {!hasFilters && <button className="button button-primary" onClick={() => setTaskToEdit(false)} type="button"><Plus size={17} /> Create your first task</button>}
              </div>
            )}
          </section>
        </section>
      </main>

      {taskToEdit !== null && (
        <TaskForm
          initialTask={taskToEdit || undefined}
          onClose={() => setTaskToEdit(null)}
          onSubmit={saveTask}
          saving={saving}
        />
      )}
      {taskToDelete && (
        <DeleteDialog
          onCancel={() => setTaskToDelete(null)}
          onConfirm={deleteTask}
          saving={saving}
          title={taskToDelete.title}
        />
      )}
      <Toast message={toast} onClose={() => setToast("")} />
    </div>
  );
}

function StatCard({ label, value, icon, tone }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-top"><span className="stat-icon">{icon}</span><span className="stat-label">{label}</span></div>
      <strong className="stat-value">{value}</strong>
      <span className="stat-footnote">{label === "Total tasks" ? "Across your workspace" : "Tasks in this category"}</span>
    </article>
  );
}
