import { useState, useEffect, useCallback } from 'react';
import * as api from './api';

// ── Tiny input sanitizer (XSS prevention on display layer) ───────────────────
function safe(str = '') {
  return String(str).replace(/[<>"'&]/g, c =>
    ({ '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '&': '&amp;' }[c]));
}

// ── Validation helpers ────────────────────────────────────────────────────────
const validators = {
  username: v => v.length >= 3 && /^[a-zA-Z0-9._-]+$/.test(v),
  password: v => v.length >= 8 && /[A-Z]/.test(v) && /[0-9]/.test(v) && /[^a-zA-Z0-9]/.test(v),
  email:    v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  gpa:      v => !isNaN(v) && Number(v) >= 0 && Number(v) <= 4.0,
};

// ════════════════════════════════════════════════════════════════════════════
//  LoginPage
// ════════════════════════════════════════════════════════════════════════════
function LoginPage({ onLogin }) {
  const [tab,      setTab]      = useState('login');
  const [form,     setForm]     = useState({ username: '', password: '', email: '', role: 'Student' });
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Client-side validation
    if (!validators.username(form.username)) { setError('Username: 3+ chars, letters/digits/._- only'); return; }
    if (!validators.password(form.password)) { setError('Password needs 8+ chars, uppercase, digit & special char'); return; }
    if (tab === 'register' && !validators.email(form.email)) { setError('Invalid email address'); return; }

    setLoading(true);
    try {
      let data;
      if (tab === 'login') {
        data = await api.login(form.username, form.password);
      } else {
        data = await api.register(form.username, form.password, form.email, form.role);
      }
      api.saveToken(data);
      onLogin(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.logo}>🎓 UniPortal</h1>
        <p style={styles.subtitle}>University Student Portal</p>

        <div style={styles.tabs}>
          {['login','register'].map(t => (
            <button key={t} onClick={() => { setTab(t); setError(''); }}
              style={{ ...styles.tab, ...(tab === t ? styles.tabActive : {}) }}>
              {t === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <Field label="Username" value={form.username} onChange={v => set('username', v)} placeholder="john.doe" />
          <Field label="Password" type="password" value={form.password} onChange={v => set('password', v)} placeholder="Min 8 chars, A-Z, 0-9, symbol" />

          {tab === 'register' && <>
            <Field label="Email" type="email" value={form.email} onChange={v => set('email', v)} placeholder="you@student.ac.za" />
            <div style={styles.fieldWrap}>
              <label style={styles.label}>Role</label>
              <select value={form.role} onChange={e => set('role', e.target.value)} style={styles.input}>
                <option value="Student">Student</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          </>}

          {error && <div style={styles.error}>{error}</div>}

          <button type="submit" disabled={loading} style={styles.btn}>
            {loading ? 'Please wait…' : tab === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div style={styles.hint}>
          <strong>Demo credentials:</strong><br />
          Admin → <code>admin / Admin@123</code><br />
          Student → <code>john.doe / Student@123</code>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
//  Dashboard
// ════════════════════════════════════════════════════════════════════════════
function Dashboard({ auth, onLogout }) {
  const isAdmin = auth.role === 'Admin';
  const [students,  setStudents]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [showForm,  setShowForm]  = useState(false);
  const [editTarget,setEditTarget]= useState(null);
  const [toast,     setToast]     = useState('');

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setStudents(await api.getStudents()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    try { await api.deleteStudent(id); showToast('Student deleted.'); load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <div style={styles.dashWrap}>
      {/* Header */}
      <header style={styles.header}>
        <span style={styles.logo2}>🎓 UniPortal</span>
        <div style={styles.userInfo}>
          <span style={{ ...styles.badge, background: isAdmin ? '#6366f1' : '#10b981' }}>
            {auth.role}
          </span>
          <span style={{ color: '#e2e8f0' }}>{auth.username}</span>
          <button onClick={onLogout} style={styles.logoutBtn}>Sign Out</button>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.toolbar}>
          <h2 style={styles.heading}>
            {isAdmin ? 'All Students' : 'My Academic Record'}
          </h2>
          {isAdmin && (
            <button onClick={() => { setEditTarget(null); setShowForm(true); }} style={styles.btn}>
              + Add Student
            </button>
          )}
        </div>

        {error   && <div style={styles.error}>{error}</div>}
        {toast   && <div style={styles.toast}>{toast}</div>}
        {loading && <div style={styles.info}>Loading…</div>}

        {!loading && students.length === 0 && (
          <div style={styles.info}>No student records found.</div>
        )}

        {!loading && students.map(s => (
          <StudentCard key={s.id} student={s} isAdmin={isAdmin}
            onEdit={() => { setEditTarget(s); setShowForm(true); }}
            onDelete={() => handleDelete(s.id, `${s.firstName} ${s.lastName}`)} />
        ))}
      </main>

      {showForm && (
        <StudentFormModal
          initial={editTarget}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); load(); showToast(editTarget ? 'Student updated.' : 'Student added.'); }}
        />
      )}
    </div>
  );
}

// ── Student Card ──────────────────────────────────────────────────────────────
function StudentCard({ student: s, isAdmin, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={styles.studentCard}>
      <div style={styles.cardHeader} onClick={() => setOpen(o => !o)}>
        <div>
          <strong style={{ fontSize: 16 }}>{safe(s.firstName)} {safe(s.lastName)}</strong>
          <span style={styles.stuNo}> · {safe(s.studentNo)}</span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ ...styles.badge, background: '#0ea5e9' }}>{safe(s.programme)}</span>
          <span style={{ color: '#94a3b8', fontSize: 12 }}>Year {s.yearOfStudy}</span>
          <span style={{ color: '#94a3b8' }}>{open ? '▲' : '▼'}</span>
        </div>
      </div>

      {open && (
        <div style={styles.cardBody}>
          <Row label="Email"   value={safe(s.email)} />
          <Row label="GPA"     value={`${s.gpa.toFixed(2)} / 4.00`} />
          <Row label="Enrolled" value={new Date(s.enrolledAt).toLocaleDateString()} />

          {s.modules?.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <strong style={{ color: '#94a3b8', fontSize: 12 }}>ENROLLED MODULES</strong>
              {s.modules.map(m => (
                <div key={m.id} style={styles.module}>
                  <span><strong>{safe(m.code)}</strong> — {safe(m.name)}</span>
                  <span style={{ color: '#94a3b8', fontSize: 12 }}>{m.credits} credits · {safe(m.lecturer)}</span>
                </div>
              ))}
            </div>
          )}

          {isAdmin && (
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button onClick={onEdit}   style={{ ...styles.btn, background: '#6366f1', padding: '6px 16px', fontSize: 13 }}>Edit</button>
              <button onClick={onDelete} style={{ ...styles.btn, background: '#ef4444', padding: '6px 16px', fontSize: 13 }}>Delete</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Student Form Modal ────────────────────────────────────────────────────────
function StudentFormModal({ initial, onClose, onSaved }) {
  const isEdit = !!initial;
  const [form, setForm] = useState({
    studentNo:   initial?.studentNo   ?? '',
    firstName:   initial?.firstName   ?? '',
    lastName:    initial?.lastName    ?? '',
    email:       initial?.email       ?? '',
    programme:   initial?.programme   ?? '',
    yearOfStudy: initial?.yearOfStudy ?? 1,
    gpa:         initial?.gpa         ?? 0,
  });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    if (!isEdit && (!form.studentNo || form.studentNo.length < 3))   return 'Student number required (min 3 chars)';
    if (!form.firstName || form.firstName.length < 1)                 return 'First name required';
    if (!form.lastName  || form.lastName.length  < 1)                 return 'Last name required';
    if (!validators.email(form.email))                                return 'Valid email required';
    if (!form.programme || form.programme.length < 2)                 return 'Programme required';
    if (form.yearOfStudy < 1 || form.yearOfStudy > 6)                return 'Year of study must be 1–6';
    if (!validators.gpa(form.gpa))                                    return 'GPA must be 0.00–4.00';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (v) { setError(v); return; }
    setLoading(true); setError('');
    try {
      if (isEdit) await api.updateStudent(initial.id, form);
      else        await api.createStudent(form);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ margin: 0, color: '#f1f5f9' }}>{isEdit ? 'Edit Student' : 'Add New Student'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: 20, cursor: 'pointer' }}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          {!isEdit && <Field label="Student No" value={form.studentNo} onChange={v => set('studentNo', v)} placeholder="STU001" />}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="First Name" value={form.firstName} onChange={v => set('firstName', v)} />
            <Field label="Last Name"  value={form.lastName}  onChange={v => set('lastName', v)} />
          </div>
          <Field label="Email" type="email" value={form.email} onChange={v => set('email', v)} />
          <Field label="Programme" value={form.programme} onChange={v => set('programme', v)} placeholder="BSc Computer Science" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Year of Study" type="number" min="1" max="6" value={form.yearOfStudy} onChange={v => set('yearOfStudy', parseInt(v))} />
            <Field label="GPA (0–4)"     type="number" min="0" max="4" step="0.01" value={form.gpa} onChange={v => set('gpa', parseFloat(v))} />
          </div>
          {error && <div style={styles.error}>{error}</div>}
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="submit" disabled={loading} style={styles.btn}>
              {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Student'}
            </button>
            <button type="button" onClick={onClose} style={{ ...styles.btn, background: '#475569' }}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Reusable Field ────────────────────────────────────────────────────────────
function Field({ label, value, onChange, type = 'text', placeholder = '', min, max, step }) {
  return (
    <div style={styles.fieldWrap}>
      <label style={styles.label}>{label}</label>
      <input
        type={type} value={value} placeholder={placeholder}
        min={min} max={max} step={step}
        onChange={e => onChange(e.target.value)}
        style={styles.input}
        autoComplete={type === 'password' ? 'current-password' : 'off'}
      />
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
      <span style={{ color: '#94a3b8', minWidth: 80, fontSize: 13 }}>{label}</span>
      <span style={{ color: '#e2e8f0', fontSize: 13 }}>{value}</span>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
//  Root App
// ════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [auth, setAuth] = useState(() => api.getToken());

  const handleLogin  = (data) => setAuth(data);
  const handleLogout = ()     => { api.clearToken(); setAuth(null); };

  if (!auth) return <LoginPage onLogin={handleLogin} />;
  return <Dashboard auth={auth} onLogout={handleLogout} />;
}

// ════════════════════════════════════════════════════════════════════════════
//  Styles
// ════════════════════════════════════════════════════════════════════════════
const styles = {
  page:        { minHeight: '100vh', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, sans-serif' },
  card:        { background: '#1e293b', padding: 36, borderRadius: 12, width: 400, boxShadow: '0 20px 60px rgba(0,0,0,0.5)' },
  logo:        { margin: 0, color: '#f1f5f9', fontSize: 24, textAlign: 'center' },
  logo2:       { color: '#f1f5f9', fontSize: 20, fontWeight: 700 },
  subtitle:    { color: '#94a3b8', textAlign: 'center', marginTop: 4, marginBottom: 24 },
  tabs:        { display: 'flex', gap: 8, marginBottom: 20 },
  tab:         { flex: 1, padding: '8px 0', border: 'none', borderRadius: 6, cursor: 'pointer', background: '#334155', color: '#94a3b8', fontSize: 14 },
  tabActive:   { background: '#6366f1', color: '#fff' },
  form:        { display: 'flex', flexDirection: 'column', gap: 14 },
  fieldWrap:   { display: 'flex', flexDirection: 'column', gap: 4 },
  label:       { color: '#94a3b8', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' },
  input:       { background: '#0f172a', border: '1px solid #334155', borderRadius: 6, padding: '10px 12px', color: '#f1f5f9', fontSize: 14, outline: 'none', width: '100%', boxSizing: 'border-box' },
  btn:         { background: '#6366f1', color: '#fff', border: 'none', borderRadius: 6, padding: '10px 20px', cursor: 'pointer', fontSize: 14, fontWeight: 600 },
  error:       { background: '#450a0a', border: '1px solid #ef4444', color: '#fca5a5', borderRadius: 6, padding: '10px 12px', fontSize: 13 },
  toast:       { background: '#052e16', border: '1px solid #10b981', color: '#6ee7b7', borderRadius: 6, padding: '10px 12px', fontSize: 13 },
  info:        { color: '#94a3b8', textAlign: 'center', padding: 32 },
  hint:        { marginTop: 20, background: '#0f172a', borderRadius: 6, padding: 12, color: '#94a3b8', fontSize: 12, lineHeight: 1.8 },
  dashWrap:    { minHeight: '100vh', background: '#0f172a', fontFamily: 'system-ui, sans-serif' },
  header:      { background: '#1e293b', padding: '14px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', position: 'sticky', top: 0, zIndex: 10 },
  userInfo:    { display: 'flex', gap: 12, alignItems: 'center' },
  badge:       { padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 700, color: '#fff' },
  logoutBtn:   { background: '#334155', color: '#e2e8f0', border: 'none', borderRadius: 6, padding: '6px 14px', cursor: 'pointer', fontSize: 13 },
  main:        { maxWidth: 900, margin: '0 auto', padding: '32px 24px' },
  toolbar:     { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  heading:     { margin: 0, color: '#f1f5f9' },
  studentCard: { background: '#1e293b', borderRadius: 10, marginBottom: 12, overflow: 'hidden', border: '1px solid #334155' },
  cardHeader:  { padding: '14px 20px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  cardBody:    { padding: '0 20px 16px', borderTop: '1px solid #334155' },
  stuNo:       { color: '#94a3b8', fontSize: 13 },
  module:      { background: '#0f172a', borderRadius: 6, padding: '8px 12px', marginTop: 6, display: 'flex', justifyContent: 'space-between' },
  overlay:     { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  modal:       { background: '#1e293b', borderRadius: 12, padding: 28, width: 520, maxHeight: '90vh', overflowY: 'auto', border: '1px solid #334155' },
};
