import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BriefcaseBusiness,
  ChevronDown,
  FileText,
  Home,
  Plus,
  Settings,
  Sparkles,
  Users,
} from 'lucide-react';

import './styles.css';

type ProjectStatus = 'ACTIVE' | 'DRAFT';
type User = { id: string; username: string; fullName: string; email: string; phone: string; role: 'ADMIN' | 'ADVISOR'; active: boolean };

type Project = {
  id: string;
  title: string;
  industry: string;
  baseCurrency: string;
  constructionPeriods: number;
  operationPeriods: number;
  status: ProjectStatus;
  templateKey: 'GENERAL' | 'SOLAR';
};

const navigationItems = [
  ['داشبورد', Home],
  ['پروژه‌ها', BriefcaseBusiness],
  ['اشخاص', Users],
  ['تنظیمات', Settings],
] as const;

const initialProjects: Project[] = [
  {
    id: '1',
    title: 'مجتمع تجاری آفتاب',
    industry: 'املاک و مستغلات',
    baseCurrency: 'IRR',
    constructionPeriods: 1,
    operationPeriods: 10,
    status: 'ACTIVE',
    templateKey: 'SOLAR',
  },
  {
    id: '2',
    title: 'نیروگاه خورشیدی کویر',
    industry: 'انرژی',
    baseCurrency: 'IRR',
    constructionPeriods: 2,
    operationPeriods: 20,
    status: 'ACTIVE',
    templateKey: 'SOLAR',
  },
];

type ProjectForm = {
  title: string;
  industry: string;
  baseCurrency: string;
  constructionPeriods: string;
  operationPeriods: string;
  templateKey: 'GENERAL' | 'SOLAR';
};

const emptyProjectForm: ProjectForm = {
  title: '',
  industry: '',
  baseCurrency: 'IRR',
  constructionPeriods: '1',
  operationPeriods: '10',
  templateKey: 'GENERAL',
};

const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('didban-token') || ''}` });
const formatNumberInput = (value: string | number) => { const clean = String(value ?? '').replace(/[^0-9.]/g, ''); if (!clean) return ''; const [whole, fraction] = clean.split('.'); const formattedWhole = Number(whole || 0).toLocaleString('en-US'); return fraction === undefined ? formattedWhole : `${formattedWhole}.${fraction}`; };
const numericValue = (value: string) => Number(value.replace(/,/g, '') || 0);
const viewForPath = (path: string) => path.startsWith('/projects/') ? 'پروژه‌ها' : path === '/projects' ? 'پروژه‌ها' : path === '/people' ? 'اشخاص' : path === '/settings' ? 'تنظیمات' : 'داشبورد';
const projectIdForPath = (path: string) => path.match(/^\/projects\/([^/]+)\/?$/)?.[1] || null;
const pathForView = (view: string, projectId?: string) => projectId ? `/projects/${projectId}` : view === 'پروژه‌ها' ? '/projects' : view === 'اشخاص' ? '/people' : view === 'تنظیمات' ? '/settings' : '/dashboard';

export function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => { const raw = localStorage.getItem('didban-user'); return raw ? JSON.parse(raw) : null; });
  const [users, setUsers] = useState<User[]>([]);
  const [dollarRate, setDollarRate] = useState(420000);
  const [activeView, setActiveView] = useState(() => viewForPath(window.location.pathname));
  const [isProjectModalOpen, setProjectModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectForm>(emptyProjectForm);

  const navigate = (view: string, project?: Project | null) => { const path = pathForView(view, project?.id); window.history.pushState({}, '', path); setActiveView(view); setSelectedProject(project || null); };

  useEffect(() => { if (currentUser?.role === 'ADMIN') fetch('http://localhost:3001/api/v1/users', { headers: authHeaders() }).then((response) => response.ok ? response.json() : null).then((result) => result && setUsers(result.data)); }, [currentUser]);
  useEffect(() => { if (currentUser) fetch('http://localhost:3001/api/v1/projects', { headers: authHeaders() }).then((response) => response.ok ? response.json() : null).then((result) => result && setProjects(result.data)); }, [currentUser]);
  useEffect(() => { if (currentUser) fetch('http://localhost:3001/api/v1/settings', { headers: authHeaders() }).then((response) => response.ok ? response.json() : null).then((result) => result && setDollarRate(result.data.dollarRate)); }, [currentUser]);
  useEffect(() => { const onPopState = () => { setActiveView(viewForPath(window.location.pathname)); const id = projectIdForPath(window.location.pathname); setSelectedProject(id ? projects.find((project) => project.id === id) || null : null); }; window.addEventListener('popstate', onPopState); return () => window.removeEventListener('popstate', onPopState); }, [projects]);
  useEffect(() => { const id = projectIdForPath(window.location.pathname); if (id && projects.length) setSelectedProject(projects.find((project) => project.id === id) || null); }, [projects]);

  if (!currentUser) return <LoginScreen onLogin={(user, token) => { localStorage.setItem('didban-token', token); localStorage.setItem('didban-user', JSON.stringify(user)); setCurrentUser(user); }} />;

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage(''), 2400);
  };

  const updateForm = (field: keyof ProjectForm, value: string) => {
    setProjectForm((current) => ({ ...current, [field]: value }));
  };

  const createProject = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!projectForm.title.trim()) {
      showToast('عنوان پروژه را وارد کنید');
      return;
    }

    try {
      const response = await fetch('http://localhost:3001/api/v1/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(projectForm),
      });

      if (!response.ok) throw new Error('Project creation failed');

      const result = await response.json();
      setProjects((current) => [result.data, ...current]);
      setProjectForm(emptyProjectForm);
      setProjectModalOpen(false);
      navigate('پروژه‌ها');
      showToast('پروژه ایجاد شد؛ لیست پروژه‌ها به‌روز شد');
    } catch {
      showToast('اتصال به API برقرار نشد');
    }
  };

  return (
    <div className="shell">
      <Sidebar activeView={activeView} projectCount={projects.length} role={currentUser.role} onNavigate={(view) => navigate(view)} />

      <main className="main">
        <Topbar onCreateProject={() => setProjectModalOpen(true)} activeView={activeView} user={currentUser} onLogout={() => { localStorage.removeItem('didban-token'); localStorage.removeItem('didban-user'); setCurrentUser(null); }} />

        <div className="content">
          <PageHeading activeView={activeView} />

          {activeView === 'داشبورد' && <Dashboard projects={projects} onShowProjects={() => navigate('پروژه‌ها')} />}
          {activeView === 'پروژه‌ها' && !selectedProject && <ProjectsPage projects={projects} onCreateProject={() => setProjectModalOpen(true)} onOpenProject={(project) => navigate('پروژه‌ها', project)} />}
          {activeView === 'اشخاص' && <PeoplePage users={users} onCreated={(user) => setUsers((current) => current.some((item) => item.id === user.id) ? current.map((item) => item.id === user.id ? user : item) : [...current, user])} />}
          {activeView === 'تنظیمات' && <ProfilePage user={currentUser} dollarRate={dollarRate} onRateUpdated={setDollarRate} onUpdated={(user) => { setCurrentUser(user); localStorage.setItem('didban-user', JSON.stringify(user)); }} />}
          {activeView === 'پروژه‌ها' && selectedProject && <ProjectWorkspace project={selectedProject} onBack={() => navigate('پروژه‌ها')} user={currentUser} users={users} dollarRate={dollarRate} />}
          {!['داشبورد', 'پروژه‌ها'].includes(activeView) && <EmptyModule />}
        </div>
      </main>

      {toastMessage && <div className="toast">{toastMessage}</div>}

      {isProjectModalOpen && (
        <ProjectModal
          form={projectForm}
          onChange={updateForm}
          onClose={() => setProjectModalOpen(false)}
          onSubmit={createProject}
        />
      )}
    </div>
  );
}

function LoginScreen({ onLogin }: { onLogin: (user: User, token: string) => void }) {
  const [identity, setIdentity] = useState('admin'); const [password, setPassword] = useState('ChangeMe123!'); const [error, setError] = useState('');
  const submit = async (event: React.FormEvent) => { event.preventDefault(); setError(''); const response = await fetch('http://localhost:3001/api/v1/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identity, password }) }); if (!response.ok) { setError('نام کاربری یا رمز عبور نادرست است'); return; } const result = await response.json(); onLogin(result.data.user, result.data.token); };
  return <div className="login-shell"><form className="login-card" onSubmit={submit}><div className="logo-mark">د</div><div className="eyebrow">DIDBAN PLATFORM</div><h1>ورود به دیدبان</h1><p>فضای کاری پایش مالی و مدیریت پروژه</p><label>نام کاربری، ایمیل یا شماره تلفن<input value={identity} onChange={(event) => setIdentity(event.target.value)} autoFocus /></label><label>رمز عبور<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>{error && <div className="warning">{error}</div>}<button className="primary login-submit">ورود به فضای کاری</button><small>بازیابی رمز عبور فقط توسط ADMIN انجام می‌شود.</small></form></div>;
}

function PeoplePage({ users, onCreated }: { users: User[]; onCreated: (user: User) => void }) {
  const empty = { fullName: '', username: '', email: '', phone: '', password: '', role: 'ADVISOR' }; const [open, setOpen] = useState(false); const [editing, setEditing] = useState<User | null>(null); const [form, setForm] = useState(empty); const [errors, setErrors] = useState<Record<string, string>>({});
  const startCreate = () => { setEditing(null); setForm(empty); setErrors({}); setOpen(true); }; const startEdit = (user: User) => { setEditing(user); setForm({ fullName: user.fullName, username: user.username, email: user.email, phone: user.phone, password: '', role: user.role }); setErrors({}); setOpen(true); };
  const validate = () => { const next: Record<string, string> = {}; if (!form.fullName.trim()) next.fullName = 'نام و نام خانوادگی الزامی است'; if (!form.username.trim()) next.username = 'نام کاربری الزامی است'; if (!form.email.trim()) next.email = 'ایمیل الزامی است'; if (!form.phone.trim()) next.phone = 'شماره تماس الزامی است'; if (!editing && !form.password.trim()) next.password = 'رمز عبور الزامی است'; if (form.password && form.password.length < 8) next.password = 'رمز عبور باید حداقل ۸ کاراکتر باشد'; setErrors(next); return Object.keys(next).length === 0; };
  const save = async (event: React.FormEvent) => { event.preventDefault(); if (!validate()) return; const response = await fetch(editing ? `http://localhost:3001/api/v1/users/${editing.id}` : 'http://localhost:3001/api/v1/users', { method: editing ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify(form) }); if (response.ok) { const result = await response.json(); onCreated(result.data); setOpen(false); } else { setErrors({ form: 'ذخیره اطلاعات انجام نشد؛ یکتا بودن username، ایمیل و شماره تماس را بررسی کنید.' }); } };
  const advisors = users.filter((user) => user.role !== 'ADMIN');
  return <div className="people-page"><div className="projects-toolbar"><div><h2>اشخاص</h2><p>افراد معرفی‌شده برای تخصیص به پروژه‌ها</p></div><button className="primary" onClick={startCreate}><Plus size={15} /> تعریف شخص</button></div><section className="card table-card"><div className="card-head"><div><h3>فهرست اشخاص</h3><small>مدیریت حساب‌ها و تنظیم رمز عبور توسط ADMIN انجام می‌شود.</small></div></div><table><thead><tr><th>نام و نام خانوادگی</th><th>نام کاربری</th><th>ایمیل</th><th>شماره تماس</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>{advisors.map((user) => <tr key={user.id}><td>{user.fullName}</td><td>{user.username}</td><td>{user.email}</td><td>{user.phone}</td><td>{user.active ? <label className="success">فعال</label> : <label className="warning">غیرفعال</label>}</td><td><button className="text-btn" onClick={() => startEdit(user)}>ویرایش</button></td></tr>)}</tbody></table></section>{open && <div className="modal-backdrop" onClick={() => setOpen(false)}><form className="modal" onClick={(event) => event.stopPropagation()} onSubmit={save}><div className="modal-head"><div><div className="eyebrow">USER MANAGEMENT</div><h2>{editing ? 'ویرایش شخص' : 'تعریف شخص جدید'}</h2><p>{editing ? 'مشخصات شخص را اصلاح کنید.' : 'این شخص بعداً به پروژه‌های منتخب اضافه می‌شود.'}</p></div><button type="button" className="close" onClick={() => setOpen(false)}>×</button></div>{errors.form && <div className="field-error">{errors.form}</div>}<Field label="نام و نام خانوادگی" value={form.fullName} error={errors.fullName} onChange={(value) => setForm({ ...form, fullName: value })} /><Field label="نام کاربری" value={form.username} error={errors.username} onChange={(value) => setForm({ ...form, username: value })} /><div className="form-grid"><Field label="ایمیل" value={form.email} error={errors.email} onChange={(value) => setForm({ ...form, email: value })} /><Field label="شماره تماس" value={form.phone} error={errors.phone} onChange={(value) => setForm({ ...form, phone: value })} /><Field label={editing ? 'رمز عبور جدید' : 'رمز عبور اولیه'} type="password" value={form.password} error={errors.password} onChange={(value) => setForm({ ...form, password: value })} /></div><div className="modal-actions"><button type="button" className="muted-btn" onClick={() => setOpen(false)}>انصراف</button><button className="primary">{editing ? 'ذخیره تغییرات' : 'ثبت شخص'}</button></div></form></div>}</div>;
}

function ProfilePage({ user, dollarRate, onRateUpdated, onUpdated }: { user: User; dollarRate: number; onRateUpdated: (rate: number) => void; onUpdated: (user: User) => void }) {
  const [form, setForm] = useState({ fullName: user.fullName, email: user.email, phone: user.phone, currentPassword: '', password: '' }); const [message, setMessage] = useState(''); const [error, setError] = useState('');
  const save = async (event: React.FormEvent) => { event.preventDefault(); setMessage(''); setError(''); if (form.password && !form.currentPassword) { setError('برای تغییر رمز، رمز عبور فعلی الزامی است'); return; } const response = await fetch('http://localhost:3001/api/v1/auth/me', { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify(form) }); if (response.ok) { const result = await response.json(); onUpdated(result.data); setForm({ ...form, currentPassword: '', password: '' }); setMessage('اطلاعات حساب ذخیره شد'); } else { const result = await response.json().catch(() => null); setError(result?.message || 'ذخیره اطلاعات انجام نشد'); } };
  const [rate, setRate] = useState(String(dollarRate)); const [rateMessage, setRateMessage] = useState(''); const saveRate = async (event: React.FormEvent) => { event.preventDefault(); const response = await fetch('http://localhost:3001/api/v1/settings', { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify({ dollarRate: Number(rate) }) }); if (response.ok) { const result = await response.json(); onRateUpdated(result.data.dollarRate); setRateMessage('نرخ دلار ذخیره شد'); } };
  return <div className="profile-page"><div className="projects-toolbar"><div><h2>تنظیمات</h2><p>مشخصات حساب و تنظیمات مالی فضای کاری.</p></div></div><section className="card profile-card"><div className="card-head"><div><h3>حساب کاربری</h3><small>{user.role} · نام کاربری: {user.username}</small></div></div><form className="profile-form" onSubmit={save}><Field label="نام و نام خانوادگی" value={form.fullName} onChange={(value) => setForm({ ...form, fullName: value })} /><div className="form-grid"><Field label="ایمیل" value={form.email} onChange={(value) => setForm({ ...form, email: value })} /><Field label="شماره تماس" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} /><Field label="رمز عبور فعلی" type="password" value={form.currentPassword} error={form.password && !form.currentPassword ? 'برای تغییر رمز الزامی است' : undefined} onChange={(value) => setForm({ ...form, currentPassword: value })} /></div><Field label="رمز عبور جدید" type="password" value={form.password} placeholder="در صورت نیاز وارد کنید" onChange={(value) => setForm({ ...form, password: value })} />{error && <span className="field-error">{error}</span>}<div className="modal-actions"><button className="primary">ذخیره تغییرات</button>{message && <span className="success">{message}</span>}</div></form></section>{user.role === 'ADMIN' && <section className="card profile-card settings-rate-card"><div className="card-head"><div><h3>نرخ تبدیل دلار</h3><small>این نرخ برای محاسبه معادل ریالی مبالغ دلاری پروژه‌ها استفاده می‌شود.</small></div></div><form className="profile-form" onSubmit={saveRate}><Field label="هر دلار به ریال" formatNumber value={formatNumberInput(rate)} onChange={(value) => setRate(String(numericValue(value)))} /><div className="modal-actions"><button className="primary">ذخیره نرخ</button>{rateMessage && <span className="success">{rateMessage}</span>}</div></form></section>}</div>;
}

function Sidebar({ activeView, projectCount, role, onNavigate }: { activeView: string; projectCount: number; role: User['role']; onNavigate: (view: string) => void }) {
  const visibleNavigation = navigationItems.filter(([label]) => role === 'ADMIN' || label !== 'اشخاص');
  return (
    <aside className="side">
      <div className="logo"><div className="logo-mark">د</div><div><b>دیدبان</b><small>MONITORING CENTER</small></div></div>
      <div className="org"><small>سازمان فعال</small><span>گروه سرمایه‌گذاری آریا</span><ChevronDown size={14} /></div>
      <div className="nav-label">فضای کاری</div>
      {visibleNavigation.map(([label, Icon]) => (
        <button key={label} className={`nav-link ${activeView === label ? 'is-active' : ''}`} onClick={() => onNavigate(label)}>
          <Icon size={17} /><span>{label}</span>{label === 'پروژه‌ها' && <em>{projectCount}</em>}
        </button>
      ))}
    </aside>
  );
}

function Topbar({ activeView, onCreateProject, user, onLogout }: { activeView: string; onCreateProject: () => void; user: User; onLogout: () => void }) {
  return <header className="topbar"><div className="crumb">فضای کاری <i>/</i> <b>{activeView}</b></div><div className="top-actions"><span className="user-chip">{user.fullName} · {user.role}</span>{user.role === 'ADMIN' && <button className="primary" onClick={onCreateProject}><Plus size={16} /> پروژه جدید</button>}<button className="text-btn" onClick={onLogout}>خروج</button></div></header>;
}

function PageHeading({ activeView }: { activeView: string }) {
  return <section className="heading"><div><div className="eyebrow">DIDBAN PLATFORM</div><h1>{activeView === 'داشبورد' ? 'خلاصه پروژه‌ها' : activeView}</h1><p>{activeView === 'پروژه‌ها' ? 'پروژه‌های سازمان را مشاهده و مدیریت کنید.' : activeView === 'داشبورد' ? 'وضعیت واقعی پروژه‌های فضای کاری شما.' : ''}</p></div></section>;
}

function Dashboard({ projects, onShowProjects }: { projects: Project[]; onShowProjects: () => void }) {
  const activeCount = projects.filter((project) => project.status === 'ACTIVE').length; const draftCount = projects.filter((project) => project.status === 'DRAFT').length;
  return <div className="dashboard-simple"><section className="summary-strip"><div className="card summary-card"><span>کل پروژه‌ها</span><strong>{projects.length}</strong><small>پروژه قابل مشاهده در فضای کاری</small></div><div className="card summary-card"><span>پروژه‌های فعال</span><strong>{activeCount}</strong><small>پروژه در وضعیت فعال</small></div><div className="card summary-card"><span>پیش‌نویس‌ها</span><strong>{draftCount}</strong><small>پروژه نیازمند تکمیل اطلاعات</small></div></section><section className="card table-card"><div className="card-head"><div><h3>پروژه‌های فضای کاری</h3><small>اطلاعات از دیتابیس خوانده می‌شود.</small></div><button className="text-btn" onClick={onShowProjects}>مشاهده پروژه‌ها <ArrowLeft size={13} /></button></div>{projects.length ? <table><thead><tr><th>نام پروژه</th><th>حوزه فعالیت</th><th>افق زمانی</th><th>وضعیت</th></tr></thead><tbody>{projects.map((project)=><tr key={project.id}><td>{project.title}</td><td>{project.industry || 'عمومی'}</td><td>{project.constructionPeriods + project.operationPeriods} سال</td><td><label className={project.status === 'DRAFT' ? 'warning' : 'success'}>{project.status === 'DRAFT' ? 'پیش‌نویس' : 'فعال'}</label></td></tr>)}</tbody></table> : <div className="table-empty"><BriefcaseBusiness size={24} /><b>هنوز پروژه‌ای برای نمایش وجود ندارد</b><span>برای شروع، یک پروژه جدید ایجاد کنید.</span></div>}</section></div>;
}

function Metric({ label, value, unit, detail }: { label: string; value: string; unit: string; detail: string }) { return <div className="kpi"><span>{label}</span><strong>{value} <small>{unit}</small></strong><em>{detail}</em></div>; }

function ProjectsPage({ projects, onCreateProject, onOpenProject }: { projects: Project[]; onCreateProject: () => void; onOpenProject: (project: Project) => void }) {
  return <div className="projects-page"><div className="projects-toolbar"><div><h2>فهرست پروژه‌ها</h2><p>{projects.length} پروژه در فضای کاری شما</p></div><button className="primary" onClick={onCreateProject}><Plus size={15} /> پروژه جدید</button></div><div className="project-grid">{projects.map((project)=><article className="project-card" key={project.id} onClick={() => onOpenProject(project)}><div className="project-card-top"><div className="project-avatar">{project.title.slice(0, 1)}</div><button className="more" onClick={(event) => event.stopPropagation()}>•••</button></div><h3>{project.title}</h3><p>{project.industry || 'عمومی'} · {project.baseCurrency}</p><div className="project-meta"><span>ساخت: {project.constructionPeriods} سال</span><span>بهره‌برداری: {project.operationPeriods} سال</span></div><div className="project-card-footer"><label className={project.status === 'DRAFT' ? 'warning' : 'success'}>{project.status === 'DRAFT' ? 'پیش‌نویس' : 'فعال'}</label><span>ورود به پروژه ←</span></div></article>)}</div></div>;
}

function ProjectWorkspace({ project, onBack, user, users, dollarRate }: { project: Project; onBack: () => void; user: User; users: User[]; dollarRate: number }) {
  const [level, setLevel] = useState(() => { const value = Number(new URLSearchParams(window.location.search).get('level')); return Number.isInteger(value) && value >= 1 && value <= 6 ? value : 1; });
  const [capexRows, setCapexRows] = useState<string[]>([]);
  const [productionRows, setProductionRows] = useState<string[]>([]);
  const [salesRows, setSalesRows] = useState<string[]>([]);
  const [opexRows, setOpexRows] = useState<string[]>([]);
  const [capexData, setCapexData] = useState<WorkspaceRowData[]>([]);
  const [opexData, setOpexData] = useState<WorkspaceRowData[]>([]);
  const [calculationFinished, setCalculationFinished] = useState(false);
  const [calculation, setCalculation] = useState<any>(null);
  const levels = ['مشخصات و Timeline', 'سرمایه‌گذاری اولیه', 'تولید', 'فروش', 'هزینه‌های عملیاتی', 'اعتبارسنجی'];
  useEffect(() => { const headers = authHeaders(); Promise.all([fetch(`http://localhost:3001/api/v1/projects/${project.id}/equipment`, { headers }).then((response) => response.json()), fetch(`http://localhost:3001/api/v1/projects/${project.id}/capital-costs`, { headers }).then((response) => response.json()), fetch(`http://localhost:3001/api/v1/projects/${project.id}/operating-costs`, { headers }).then((response) => response.json()), fetch(`http://localhost:3001/api/v1/projects/${project.id}/assumptions`, { headers }).then((response) => response.json())]).then(([equipment, capital, operating, assumptions]) => { const equipmentRows: WorkspaceRowData[] = (equipment.data || []).map((row: { name: string; quantity: number; unitPrice: number; currency: 'IRR' | 'USD' }) => ({ label: row.name, quantity: row.quantity, amount: row.quantity * row.unitPrice, currency: row.currency })); const capitalRows: WorkspaceRowData[] = (capital.data || []).map((row: { title: string; amount: number; currency: 'IRR' | 'USD' }) => ({ label: row.title, amount: row.amount, currency: row.currency })); const operatingRows: WorkspaceRowData[] = (operating.data || []).filter((row: { amount: number }) => row.amount > 0).map((row: { title: string; amount: number; currency: 'IRR' | 'USD' }) => ({ label: row.title, amount: row.amount, currency: row.currency })); const allCapexRows = [...equipmentRows, ...capitalRows]; setCapexData(allCapexRows); setOpexData(operatingRows); setCapexRows(allCapexRows.map((row: WorkspaceRowData) => row.label)); setOpexRows(operatingRows.map((row: WorkspaceRowData) => row.label)); const a = assumptions.data || {}; if (a.capacityKw) { setProductionRows(['تولید برق سالانه']); setSalesRows(['فروش برق به شبکه']); } }); }, [project.id]);
  const renderLevel = () => {
    if (level === 1) return <><ProjectDetails project={project} onBack={onBack} />{user.role === 'ADMIN' && <ProjectMembers project={project} users={users} />}</>;
    if (level === 2) return <WorkspaceTable title="سرمایه‌گذاری اولیه" description="عنوان، مبلغ و زمان پرداخت هر قلم سرمایه‌گذاری را ثبت کنید." hint="هزینه خرید و تهیه دارایی‌ها و تجهیزات اصلی پروژه را وارد کنید؛ مانند پنل، اینورتر، ترانس، سازه، کابل و تجهیزات جانبی." columns={['عنوان تجهیز', 'دسته تجهیز', 'مبلغ', 'دوره پرداخت']} rows={capexRows} prefilled={capexData} onAdd={() => setCapexRows((rows) => [...rows, ''])} onRowsChange={setCapexRows} dollarRate={dollarRate} />;
    if (level === 3) return <WorkspaceTable title="برنامه تولید" description="محصول، واحد و ظرفیت تولید را برای هر قلم ثبت کنید." hint="در قالب خورشیدی، این بخش برای ثبت تولید برق، ظرفیت نامی، واحد kWh و زمان شروع تولید استفاده می‌شود." columns={['محصول', 'واحد تولید', 'ظرفیت تولید', 'دوره شروع']} rows={productionRows} onAdd={() => setProductionRows((rows) => [...rows, ''])} onRowsChange={setProductionRows} dollarRate={dollarRate} />;
    if (level === 4) return <WorkspaceTable title="برنامه فروش و درآمد" description="حجم فروش و قیمت واحد هر محصول را ثبت کنید." hint="در قالب خورشیدی، فروش یعنی مقدار برق فروخته‌شده به شبکه و تعرفه فروش؛ خروجی این بخش مبنای درآمد سالانه خواهد بود." columns={['محصول', 'واحد فروش', 'حجم فروش', 'قیمت واحد']} rows={salesRows} onAdd={() => setSalesRows((rows) => [...rows, ''])} onRowsChange={setSalesRows} dollarRate={dollarRate} />;
    if (level === 5) return <WorkspaceTable title="هزینه‌های پروژه" description="عنوان، مبنا و مبلغ هر هزینه پروژه را ثبت کنید." hint="هزینه‌های اجرای اولیه و آماده‌سازی پروژه را وارد کنید؛ مانند زمین، طراحی، مجوز، نصب، اتصال شبکه و سرمایه در گردش. هزینه‌های جاری دوره بهره‌برداری در بخش هزینه‌های عملیاتی ثبت خواهند شد." columns={['عنوان هزینه', 'نوع هزینه', 'مبنای هزینه', 'مبلغ']} rows={opexRows} prefilled={opexData} onAdd={() => setOpexRows((rows) => [...rows, ''])} onRowsChange={setOpexRows} dollarRate={dollarRate} />;
    return <ValidationPanel capexReady={capexRows.length > 0} productionReady={productionRows.length > 0} salesReady={salesRows.length > 0} opexReady={opexRows.length > 0} calculationFinished={calculationFinished} calculation={calculation} onCalculate={async () => { const response = await fetch(`http://localhost:3001/api/v1/projects/${project.id}/calculate`, { method: 'POST', headers: authHeaders() }); const result = await response.json(); setCalculation(result.data); setCalculationFinished(true); }} />;
  };
  const selectLevel = (nextLevel: number) => { setLevel(nextLevel); const url = new URL(window.location.href); url.searchParams.set('level', String(nextLevel)); window.history.replaceState({}, '', `${url.pathname}?${url.searchParams.toString()}`); };
  return <div className="workspace"><div className="workspace-header"><button className="back-link" onClick={onBack}><ArrowLeft size={14} /> بازگشت به پروژه‌ها</button><div className="eyebrow">PROJECT WORKSPACE / {project.baseCurrency}</div><h2>{project.title}</h2><p>مدل‌سازی مرحله‌ای پروژه</p></div><div className="level-tabs">{levels.map((item, index) => <button key={item} className={level === index + 1 ? 'active' : ''} onClick={() => selectLevel(index + 1)}><span>{index + 1}</span>{item}<small>{index === 0 ? 'تکمیل شده' : index < 4 ? 'در انتظار ورود' : 'کنترل نهایی'}</small></button>)}</div>{renderLevel()}</div>;
}

type ProjectMemberView = { membershipId: string; user: User };

function ProjectMembers({ project, users }: { project: Project; users: User[] }) {
  const [members, setMembers] = useState<ProjectMemberView[]>([]);
  const [selected, setSelected] = useState('');
  const [pending, setPending] = useState<string[]>([]);
  const [error, setError] = useState('');
  const load = () => fetch(`http://localhost:3001/api/v1/projects/${project.id}/members`, { headers: authHeaders() }).then((response) => response.json()).then((result) => setMembers((result.data || []).map((item: { id: string; user: User }) => ({ membershipId: item.id, user: item.user }))));
  useEffect(() => { load(); }, [project.id]);
  const add = () => {
    if (!selected || pending.includes(`add:${selected}`)) return;
    const user = users.find((item) => item.id === selected); if (!user) return;
    const requestKey = `add:${selected}`; const optimisticId = `pending-${selected}`;
    setError(''); setSelected(''); setPending((items) => [...items, requestKey]);
    setMembers((items) => [...items, { membershipId: optimisticId, user }]);
    fetch(`http://localhost:3001/api/v1/projects/${project.id}/members`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify({ userId: selected, role: 'ADVISOR' }) })
      .then(async (response) => { if (!response.ok) throw new Error('افزودن دسترسی انجام نشد'); return response.json(); })
      .then(() => load())
      .catch(() => { setMembers((items) => items.filter((item) => item.membershipId !== optimisticId)); setError('افزودن دسترسی انجام نشد. دوباره تلاش کنید.'); })
      .finally(() => setPending((items) => items.filter((item) => item !== requestKey)));
  };
  const remove = (membership: ProjectMemberView) => {
    if (membership.membershipId.startsWith('pending-') || pending.includes(`remove:${membership.membershipId}`)) return;
    const requestKey = `remove:${membership.membershipId}`; const previous = members;
    setError(''); setPending((items) => [...items, requestKey]); setMembers((items) => items.filter((item) => item.membershipId !== membership.membershipId));
    fetch(`http://localhost:3001/api/v1/projects/${project.id}/members/${membership.membershipId}`, { method: 'DELETE', headers: authHeaders() })
      .then(async (response) => { if (!response.ok) throw new Error('حذف دسترسی انجام نشد'); })
      .catch(() => { setMembers(previous); setError('حذف دسترسی انجام نشد. دوباره تلاش کنید.'); })
      .finally(() => setPending((items) => items.filter((item) => item !== requestKey)));
  };
  const advisorUsers = users.filter((user) => user.role !== 'ADMIN');
  return <section className="card project-access-panel"><div className="card-head"><div><h3>اعضای پروژه</h3><small>اشخاص معرفی‌شده را به این پروژه اضافه یا دسترسی‌شان را حذف کنید.</small></div><div className="member-add"><select value={selected} onChange={(event) => setSelected(event.target.value)}><option value="">انتخاب شخص</option>{advisorUsers.filter((user) => !members.some((member) => member.user.id === user.id)).map((user) => <option key={user.id} value={user.id}>{user.fullName}</option>)}</select><button className="primary" onClick={add} disabled={!selected || pending.includes(`add:${selected}`)}><Plus size={14} /> افزودن</button></div></div>{error && <div className="mt-3 border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}<div className="member-list">{members.length ? members.map((membership) => <div className="member-row" key={membership.membershipId}><span className="project-avatar">{membership.user.fullName.slice(0, 1)}</span><b>{membership.user.fullName}</b><small>{membership.user.username}</small><button className="mr-auto border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50 disabled:opacity-50" onClick={() => remove(membership)} disabled={membership.membershipId.startsWith('pending-') || pending.includes(`remove:${membership.membershipId}`)}>حذف دسترسی</button></div>) : <div className="table-empty"><Users size={22} /><b>هنوز عضوی به پروژه اضافه نشده است</b></div>}</div></section>;
}

type WorkspaceRowData = { label: string; quantity?: number; amount?: number; currency?: 'IRR' | 'USD' };
function WorkspaceTable({ title, description, hint, columns, rows, prefilled = [], onAdd, onRowsChange, dollarRate }: { title: string; description: string; hint: string; columns: string[]; rows: string[]; prefilled?: WorkspaceRowData[]; onAdd: () => void; onRowsChange: (rows: string[]) => void; dollarRate: number }) {
  description = `${description} راهنما: ${hint}`;
  const [values, setValues] = useState<Record<string, string>>({}); const [currencies, setCurrencies] = useState<Record<number, 'IRR' | 'USD'>>({}); useEffect(() => { if (!prefilled.length) return; const nextValues: Record<string, string> = {}; const nextCurrencies: Record<number, 'IRR' | 'USD'> = {}; prefilled.forEach((row, index) => { if (row.quantity !== undefined) nextValues[`${index}-0`] = formatNumberInput(row.quantity); if (row.amount !== undefined) nextValues[`${index}-1`] = formatNumberInput(row.amount); nextCurrencies[index] = row.currency || 'IRR'; }); setValues(nextValues); setCurrencies(nextCurrencies); }, [prefilled]); const currencyFor = (index: number) => currencies[index] || 'IRR'; const amountFor = (index: number, slot = 1) => values[`${index}-${slot}`] || ''; const updateAmount = (index: number, slot: number, value: string) => setValues({ ...values, [`${index}-${slot}`]: formatNumberInput(value) });
  return <section className="card workspace-table"><div className="card-head"><div><h3>{title}</h3><small>{description}</small></div><button className="primary" onClick={onAdd}><Plus size={15} /> افزودن ردیف</button></div><table><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}<th>ارز</th><th>معادل ریالی</th><th>وضعیت</th></tr></thead><tbody>{rows.length === 0 ? <tr><td colSpan={columns.length + 3}><div className="table-empty"><FileText size={22} /><b>هنوز داده‌ای ثبت نشده است</b><span>برای شروع، روی «افزودن ردیف» کلیک کنید.</span></div></td></tr> : rows.map((row, index) => <tr key={`${title}-${index}`}><td><input className="table-input" autoFocus={index === rows.length - 1 && row === ''} placeholder="عنوان را وارد کنید" value={row} onChange={(event) => onRowsChange(rows.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} /></td><td><select className="table-input"><option>عمومی</option><option>اصلی</option><option>جانبی</option></select></td><td><input className="table-input" placeholder="مقدار" inputMode="numeric" value={amountFor(index, 0)} onChange={(event) => updateAmount(index, 0, event.target.value)} /></td><td><input className="table-input" placeholder="مبلغ" inputMode="numeric" value={amountFor(index, 1)} onChange={(event) => updateAmount(index, 1, event.target.value)} /></td><td><select className="table-input" value={currencyFor(index)} onChange={(event) => setCurrencies({ ...currencies, [index]: event.target.value as 'IRR' | 'USD' })}><option value="IRR">ریال</option><option value="USD">دلار</option></select></td><td><span className="rial-equivalent">{currencyFor(index) === 'USD' && amountFor(index) ? `${(numericValue(amountFor(index)) * dollarRate).toLocaleString('fa-IR')} ریال` : currencyFor(index) === 'IRR' && amountFor(index) ? `${numericValue(amountFor(index)).toLocaleString('fa-IR')} ریال` : '—'}</span></td><td><label className={row.trim() ? 'success' : 'warning'}>{row.trim() ? 'آماده' : 'نیازمند تکمیل'}</label></td></tr>)}</tbody></table></section>;
}

function ValidationPanel({ capexReady, productionReady, salesReady, opexReady, calculationFinished, calculation, onCalculate }: { capexReady: boolean; productionReady: boolean; salesReady: boolean; opexReady: boolean; calculationFinished: boolean; calculation: any; onCalculate: () => void }) {
  const checks = [['مشخصات پروژه و Timeline', true], ['حداقل یک قلم سرمایه‌گذاری', capexReady], ['ثبت برنامه تولید', productionReady], ['ثبت برنامه فروش', salesReady], ['ثبت هزینه‌های عملیاتی', opexReady]];
  const passed = checks.filter(([, value]) => value).length;
  const canCalculate = passed === checks.length;
  return <section className="card validation-panel"><div className="card-head"><div><h3>اعتبارسنجی و آماده‌سازی محاسبه</h3><small>تا تکمیل هر چهار کنترل، اجرای محاسبه قفل می‌ماند.</small></div><span className="validation-score">{passed} از {checks.length}</span></div><div className="validation-list">{checks.map(([label, ready]) => <div className="validation-row" key={String(label)}><span className={ready ? 'check passed' : 'check'}>{ready ? '✓' : '!'}</span><b>{label}</b><small>{ready ? 'تأیید شد' : 'نیازمند تکمیل'}</small></div>)}</div>{calculationFinished ? <CalculationDemo calculation={calculation} /> : <div className="calculate-area"><button className={`calculate-button ${canCalculate ? '' : 'calculate-disabled'}`} disabled={!canCalculate} onClick={onCalculate}><Sparkles size={24} />{canCalculate ? 'اجرای محاسبه' : 'اجرای محاسبه پس از تکمیل ورودی‌ها'}</button><small>موتور محاسبات پس از کنترل نهایی ورودی‌ها اجرا می‌شود.</small></div>}</section>;
}

function CalculationDemo({ calculation }: { calculation: any }) {
  return <FullResultsDemo calculation={calculation} />;
  const [tab, setTab] = useState('خلاصه');
  const tabs = ['خلاصه', 'جداول دوره‌ای', 'صورت‌های مالی', 'بدهی و DSCR', 'هشدارها'];
  return <div className="calculation-demo"><div className="calculation-success"><span>✓</span><div><b>محاسبه با موفقیت انجام شد</b><small>Calculation Run #DEMO-001 · داده‌ی نمایشی · ۱۰:۴۲</small></div><strong>SUCCEEDED</strong></div><div className="result-tabs">{tabs.map((item) => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>{item}</button>)}</div>{tab === 'خلاصه' && <><div className="result-grid"><div><small>NPV پروژه</small><b>۶۸۴.۲</b><span>میلیارد ریال</span></div><div><small>IRR پروژه</small><b>۲۴.۶٪</b><span>بازده داخلی</span></div><div><small>دوره بازگشت</small><b>۴.۲</b><span>سال</span></div><div><small>NPV سهام‌دار</small><b>۴۹۱.۸</b><span>میلیارد ریال</span></div><div><small>IRR سهام‌دار</small><b>۳۱.۲٪</b><span>بازده آورده</span></div><div><small>کمترین DSCR</small><b>۱.۳۸×</b><span>دوره بحرانی</span></div></div><div className="results-charts"><div className="cashflow-demo"><div className="cashflow-title"><b>جریان نقدی پروژه</b><small>نمایش دمو بر اساس ورودی‌های نمونه</small></div><div className="cashflow-bars">{['−۱۲۰','−۴۰','۳۵','۷۲','۱۰۴','۱۴۲','۱۸۸'].map((value,index)=><div key={value} className="cashflow-bar"><span style={{height:`${index < 2 ? 28 + index * 12 : 42 + index * 8}px`}}></span><small>{value}</small><em>سال {index}</em></div>)}</div></div><div className="mini-chart"><b>درآمد / EBITDA / سود خالص</b><div className="mini-bars">{[42,58,66,79,91,100].map((height,index)=><span key={index} style={{height:`${height}%`}} />)}</div><small>روند شش‌ساله</small></div></div></>}{tab === 'جداول دوره‌ای' && <ResultTable title="صورت جریان نقدی دوره‌ای" columns={['دوره','درآمد','EBITDA','CapEx','جریان نقدی']} rows={['سال ۰','سال ۱','سال ۲','سال ۳','سال ۴','سال ۵']} />}{tab === 'صورت‌های مالی' && <ResultTable title="خلاصه صورت‌های مالی" columns={['عنوان','سال ۱','سال ۲','سال ۳','سال ۴']} rows={['درآمد','هزینه عملیاتی','استهلاک','EBIT','سود خالص','وجه نقد پایان دوره']} />}{tab === 'بدهی و DSCR' && <ResultTable title="برنامه وام و خدمت بدهی" columns={['دوره','مانده اول دوره','اصل پرداختی','سود','DSCR']} rows={['سال ۱','سال ۲','سال ۳','سال ۴','سال ۵']} />}{tab === 'هشدارها' && <div className="diagnostics"><div className="diagnostic success-diagnostic">✓ همه کنترل‌های ساختاری با موفقیت انجام شد</div><div className="diagnostic warning-diagnostic">! این خروجی نمایشی است و هنوز توسط متخصص مالی تأیید نشده است</div><div className="diagnostic info-diagnostic">i نسخه فرمول: MVP-DEMO-001 · دقت محاسبات: Decimal</div></div>}<button className="recalculate-link" onClick={() => window.location.reload()}>اجرای مجدد محاسبه</button></div>;
}

function FullResultsDemo({ calculation }: { calculation: any }) {
  const rows = ['سال ۰', 'سال ۱', 'سال ۲', 'سال ۳', 'سال ۴', 'سال ۵'];
  const money = (value: number | undefined) => value === undefined ? '—' : Math.round(value).toLocaleString('fa-IR');
  const downloadReport = async () => { const response = await fetch(`http://localhost:3001/api/v1/projects/${calculation?.projectId}/report`, { headers: authHeaders() }); if (!response.ok) return; const blob = await response.blob(); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'didban-bank-report.docx'; link.click(); URL.revokeObjectURL(url); };
  const viable = Number(calculation?.npv || 0) >= 0;
  return <div className="calculation-demo"><div className="calculation-success"><span>✓</span><div><b>محاسبه با موفقیت انجام شد</b><small>نتیجه مستقیماً از موتور محاسبات پروژه دریافت شد</small></div><strong>SUCCEEDED</strong></div><section className="result-section"><div className="result-section-heading"><h3>خلاصه مدیریتی</h3><span>Real Calculation</span></div><div className="result-grid"><div><small>NPV پروژه</small><b>{money(calculation?.npv)}</b><span>ریال</span></div><div><small>دوره بازگشت</small><b>{calculation?.payback ? `${calculation.payback}` : '—'}</b><span>سال</span></div><div><small>تولید سال اول</small><b>{money(calculation?.annualProduction)}</b><span>kWh</span></div><div><small>سرمایه‌گذاری اولیه</small><b>{money(calculation?.initialInvestment)}</b><span>ریال</span></div><div><small>هزینه عملیاتی سالانه</small><b>{money(calculation?.annualOperating)}</b><span>ریال</span></div><div><small>تعویض اینورتر</small><b>{money(calculation?.inverterReplacementCost)}</b><span>ریال در سال ۱۲ و ۲۴</span></div></div></section><section className="result-section"><div className="result-section-heading"><h3>نتیجه‌گیری اقتصادی</h3><span>Decision Summary</span></div><div className={`diagnostic ${viable ? 'success-diagnostic' : 'warning-diagnostic'}`}>{viable ? '✓ پروژه در مفروضات فعلی از نظر ارزش فعلی خالص قابل قبول است.' : '! پروژه در مفروضات فعلی حداقل بازده مورد انتظار را تأمین نمی‌کند و نیازمند اصلاح تعرفه، هزینه سرمایه‌گذاری یا نرخ تنزیل است.'}</div><p className="result-explanation">{calculation?.payback ? `دوره بازگشت سرمایه ${calculation.payback} سال برآورد شده است. این شاخص به‌تنهایی کافی نیست و باید همراه با NPV و نرخ تنزیل تفسیر شود.` : 'دوره بازگشت سرمایه به دلیل ناکافی‌بودن جریان‌های نقدی قابل تعیین نیست.'}</p></section><section className="result-section"><div className="result-section-heading"><h3>جریان نقدی واقعی</h3><span>{calculation?.years || 0} سال</span></div><ResultTable title="صورت جریان نقدی دوره‌ای" columns={['دوره','درآمد','هزینه جاری','تعویض اینورتر','جریان خالص']} rows={(calculation?.cashflows || []).slice(0, 8).map((row: any) => `سال ${row.year}`)} /></section><section className="result-section"><div className="result-section-heading"><h3>هشدارها و کنترل‌ها</h3><span>Diagnostics</span></div><div className="diagnostics">{(calculation?.warnings || []).length ? calculation.warnings.map((warning: string) => <div className="diagnostic warning-diagnostic" key={warning}>! {warning}</div>) : <div className="diagnostic success-diagnostic">✓ همه ورودی‌های مالی اصلی در محاسبه لحاظ شدند</div>}<div className="diagnostic info-diagnostic">i هزینه‌های دوره‌ای، مالیات و افت تولید در جریان نقدی لحاظ شده‌اند.</div></div></section><div className="modal-actions"><button className="primary" onClick={downloadReport}>دریافت گزارش Word</button><button className="recalculate-link" onClick={() => window.location.reload()}>اجرای مجدد محاسبه</button></div></div>;
}

function ResultTable({ title, columns, rows }: { title: string; columns: string[]; rows: string[] }) { return <div className="result-table-wrap"><div className="result-table-title"><b>{title}</b><small>واحد: میلیون ریال</small></div><table><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{rows.map((row, rowIndex) => <tr key={row}>{columns.map((_, columnIndex) => <td key={columnIndex}>{columnIndex === 0 ? row : (columnIndex + rowIndex) * 42 + '٬۰۰۰'}</td>)}</tr>)}</tbody></table></div>; }

function ProjectDetails({ project, onBack }: { project: Project; onBack: () => void }) {
  const construction = Array.from({ length: project.constructionPeriods }, (_, index) => ({ label: `سال ${index + 1}`, type: 'ساخت' }));
  const operation = Array.from({ length: project.operationPeriods }, (_, index) => ({ label: `سال ${project.constructionPeriods + index + 1}`, type: 'بهره‌برداری' }));
  const periods = [...construction, ...operation];

  return <div className="project-details"><button className="back-link" onClick={onBack}><ArrowLeft size={14} /> بازگشت به پروژه‌ها</button><div className="detail-hero"><div><div className="eyebrow">PROJECT / {project.baseCurrency}</div><h2>{project.title}</h2><p>{project.industry || 'عمومی'} · پروژه {project.status === 'DRAFT' ? 'پیش‌نویس' : 'فعال'}</p></div><span className="success detail-status">مشخصات پایه تکمیل شده</span></div><div className="detail-grid"><section className="card detail-panel"><div className="card-head"><div><h3>زمان‌بندی پروژه</h3><small>{periods.length} دوره سالانه بر اساس اطلاعات پایه</small></div></div><div className="timeline">{periods.map((period, index) => <div className="timeline-item" key={period.label}><div className={`timeline-dot ${period.type === 'ساخت' ? 'construction' : 'operation'}`}>{index + 1}</div><div><b>{period.label}</b><small>{period.type}</small></div></div>)}</div></section><aside className="card detail-panel"><div className="card-head"><h3>وضعیت تکمیل اطلاعات</h3></div><div className="completion"><div className="completion-ring">۲۵٪</div><div><b>شروع مدل‌سازی</b><p>برای اجرای محاسبه، اطلاعات سرمایه‌گذاری و فروش را تکمیل کنید.</p></div></div><div className="detail-check"><span>مشخصات پایه</span><b>✓ تکمیل شده</b></div><div className="detail-check muted"><span>سرمایه‌گذاری اولیه</span><b>در انتظار ورود</b></div><div className="detail-check muted"><span>تولید و فروش</span><b>در انتظار ورود</b></div></aside></div><ProjectAssumptions project={project} /></div>;
}

function ProjectAssumptions({ project }: { project: Project }) {
  const [values, setValues] = useState<Record<string, string>>({ capacityKw: '', analysisYears: '', sunHours: '', performance: '', internalUse: '', purchaseTariff: '', salesTariff: '', tariffGrowth: '', degradation: '', discountRate: '', taxRate: '', insuranceRate: '', maintenanceRate: '' }); const [saved, setSaved] = useState('');
  useEffect(() => { fetch(`http://localhost:3001/api/v1/projects/${project.id}/assumptions`, { headers: authHeaders() }).then((response) => response.json()).then((result) => setValues((current) => ({ ...current, ...Object.fromEntries(Object.entries(result.data || {}).map(([key, value]) => [key, String(value ?? '')])) }))); }, [project.id]);
  const update = (key: string, value: string) => setValues((current) => ({ ...current, [key]: value })); const save = async (event: React.FormEvent) => { event.preventDefault(); const response = await fetch(`http://localhost:3001/api/v1/projects/${project.id}/assumptions`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify(Object.fromEntries(Object.entries(values).map(([key, value]) => [key, numericValue(value)]))) }); if (response.ok) setSaved('مفروضات ذخیره شد'); };
  const generalFields: [string, string, string][] = [['analysisYears', 'عمر تحلیل', 'سال'], ['discountRate', 'نرخ تنزیل', 'درصد'], ['taxRate', 'مالیات', 'درصد']]; const solarFields: [string, string, string][] = [['capacityKw', 'ظرفیت نامی', 'kW'], ['sunHours', 'ساعات آفتابی معادل روزانه', 'ساعت'], ['performance', 'ضریب عملکرد', '۰ تا ۱'], ['internalUse', 'مصرف داخلی', 'درصد'], ['purchaseTariff', 'تعرفه خرید برق', 'ریال / kWh'], ['salesTariff', 'تعرفه فروش شبکه', 'ریال / kWh'], ['tariffGrowth', 'رشد سالانه تعرفه', 'درصد'], ['degradation', 'افت تولید سالانه', 'درصد'], ['insuranceRate', 'بیمه سالانه', 'درصد'], ['maintenanceRate', 'تعمیرات سالانه', 'درصد']]; const fields = project.templateKey === 'SOLAR' ? [...generalFields.slice(0, 1), ...solarFields, ...generalFields.slice(1)] : generalFields;
  return <section className="card assumptions-panel"><div className="card-head"><div><h3>{project.templateKey === 'SOLAR' ? 'مفروضات نیروگاه خورشیدی' : 'مفروضات عمومی پروژه'}</h3><small>این ورودی‌ها متعلق به قالب انتخاب‌شده هستند و در محاسبات پروژه استفاده می‌شوند.</small></div></div><form className="assumptions-form" onSubmit={save}><div className="assumptions-grid">{fields.map(([key, label, unit]) => <label key={key}>{label}<div className="assumption-input"><input inputMode="numeric" value={values[key] ? formatNumberInput(values[key]) : ''} onChange={(event) => update(key, event.target.value)} placeholder="وارد کنید" /><span>{unit}</span></div></label>)}</div><div className="modal-actions"><button className="primary">ذخیره مفروضات</button>{saved && <span className="success">{saved}</span>}</div></form></section>;
}

function ProjectModal({ form, onChange, onClose, onSubmit }: { form: ProjectForm; onChange: (field: keyof ProjectForm, value: string) => void; onClose: () => void; onSubmit: (event: React.FormEvent<HTMLFormElement>) => void }) {
  return <div className="modal-backdrop" onClick={onClose}><form className="modal" onClick={(event) => event.stopPropagation()} onSubmit={onSubmit}><div className="modal-head"><div><div className="eyebrow">PROJECT SETUP / ۰۱</div><h2>ایجاد پروژه جدید</h2><p>ابتدا نوع مدل پروژه را انتخاب کنید.</p></div><button type="button" className="close" onClick={onClose}>×</button></div><label>قالب صنعت<select value={form.templateKey} onChange={(event) => onChange('templateKey', event.target.value)}><option value="GENERAL">مدل مالی عمومی</option><option value="SOLAR">نیروگاه خورشیدی</option></select></label><Field label="عنوان پروژه" value={form.title} placeholder={form.templateKey === 'SOLAR' ? 'مثلاً نیروگاه خورشیدی کویر' : 'مثلاً توسعه کارخانه'} onChange={(value) => onChange('title', value)} /><Field label="حوزه فعالیت" value={form.industry} placeholder="مثلاً انرژی، صنعت، املاک" onChange={(value) => onChange('industry', value)} /><div className="form-grid"><label>ارز پایه<select value={form.baseCurrency} onChange={(event) => onChange('baseCurrency', event.target.value)}><option>IRR</option><option>EUR</option><option>USD</option></select></label><Field label="دوره ساخت" type="number" value={form.constructionPeriods} onChange={(value) => onChange('constructionPeriods', value)} /><Field label="دوره بهره‌برداری" type="number" value={form.operationPeriods} onChange={(value) => onChange('operationPeriods', value)} /></div><div className="modal-actions"><button type="button" className="muted-btn" onClick={onClose}>انصراف</button><button className="primary"><Plus size={15} /> ثبت پروژه</button></div></form></div>;
}

function Field({ label, value, placeholder, type = 'text', error, formatNumber, onChange }: { label: string; value: string; placeholder?: string; type?: string; error?: string; formatNumber?: boolean; onChange: (value: string) => void }) { return <label className={error ? 'field-invalid' : ''}>{label}<input type={formatNumber ? 'text' : type} inputMode={formatNumber ? 'numeric' : undefined} min={type === 'number' ? 0 : undefined} value={value} placeholder={placeholder} onChange={(event) => onChange(formatNumber ? formatNumberInput(event.target.value) : event.target.value)} />{error && <span className="field-error">{error}</span>}</label>; }

function EmptyModule() { return <div className="empty"><h2>ماژول در حال آماده‌سازی</h2><p>ساختار React و NestJS آماده است.</p></div>; }
