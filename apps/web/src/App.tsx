import { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BriefcaseBusiness,
  ChevronDown,
  FileText,
  Home,
  Plus,
  Search,
  Settings,
  Sparkles,
} from 'lucide-react';

import './styles.css';

type ProjectStatus = 'ACTIVE' | 'DRAFT';

type Project = {
  id: string;
  title: string;
  industry: string;
  baseCurrency: string;
  constructionPeriods: number;
  operationPeriods: number;
  status: ProjectStatus;
};

const navigationItems = [
  ['داشبورد', Home],
  ['پروژه‌ها', BriefcaseBusiness],
  ['گزارش‌ها', FileText],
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
  },
  {
    id: '2',
    title: 'نیروگاه خورشیدی کویر',
    industry: 'انرژی',
    baseCurrency: 'IRR',
    constructionPeriods: 2,
    operationPeriods: 20,
    status: 'ACTIVE',
  },
];

type ProjectForm = {
  title: string;
  industry: string;
  baseCurrency: string;
  constructionPeriods: string;
  operationPeriods: string;
};

const emptyProjectForm: ProjectForm = {
  title: '',
  industry: '',
  baseCurrency: 'IRR',
  constructionPeriods: '1',
  operationPeriods: '10',
};

export function App() {
  const [activeView, setActiveView] = useState('داشبورد');
  const [isProjectModalOpen, setProjectModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectForm>(emptyProjectForm);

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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectForm),
      });

      if (!response.ok) throw new Error('Project creation failed');

      const result = await response.json();
      setProjects((current) => [result.data, ...current]);
      setProjectForm(emptyProjectForm);
      setProjectModalOpen(false);
      setActiveView('پروژه‌ها');
      showToast('پروژه ایجاد شد؛ لیست پروژه‌ها به‌روز شد');
    } catch {
      showToast('اتصال به API برقرار نشد');
    }
  };

  return (
    <div className="shell">
      <Sidebar activeView={activeView} projectCount={projects.length} onNavigate={(view) => { setSelectedProject(null); setActiveView(view); }} />

      <main className="main">
        <Topbar onCreateProject={() => setProjectModalOpen(true)} activeView={activeView} />

        <div className="content">
          <PageHeading activeView={activeView} onCalculate={() => showToast('محاسبه با نسخه فعلی اجرا شد')} />

          {activeView === 'داشبورد' && <Dashboard projects={projects} onShowProjects={() => setActiveView('پروژه‌ها')} />}
          {activeView === 'پروژه‌ها' && !selectedProject && <ProjectsPage projects={projects} onCreateProject={() => setProjectModalOpen(true)} onOpenProject={(project) => setSelectedProject(project)} />}
          {activeView === 'پروژه‌ها' && selectedProject && <ProjectWorkspace project={selectedProject} onBack={() => setSelectedProject(null)} />}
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

function Sidebar({ activeView, projectCount, onNavigate }: { activeView: string; projectCount: number; onNavigate: (view: string) => void }) {
  return (
    <aside className="side">
      <div className="logo"><div className="logo-mark">د</div><div><b>دیدبان</b><small>MONITORING CENTER</small></div></div>
      <div className="org"><small>سازمان فعال</small><span>گروه سرمایه‌گذاری آریا</span><ChevronDown size={14} /></div>
      <div className="nav-label">فضای کاری</div>
      {navigationItems.map(([label, Icon]) => (
        <button key={label} className={`nav-link ${activeView === label ? 'is-active' : ''}`} onClick={() => onNavigate(label)}>
          <Icon size={17} /><span>{label}</span>{label === 'پروژه‌ها' && <em>{projectCount}</em>}
        </button>
      ))}
    </aside>
  );
}

function Topbar({ activeView, onCreateProject }: { activeView: string; onCreateProject: () => void }) {
  return <header className="topbar"><div className="crumb">فضای کاری <i>/</i> <b>{activeView}</b></div><div className="top-actions"><button className="round"><Search size={18} /></button><button className="round"><Bell size={18} /></button><button className="primary" onClick={onCreateProject}><Plus size={16} /> پروژه جدید</button></div></header>;
}

function PageHeading({ activeView, onCalculate }: { activeView: string; onCalculate: () => void }) {
  return <section className="heading"><div><div className="eyebrow">MONITORING CENTER / ۰۱</div><h1>{activeView === 'داشبورد' ? 'نمای کلی سازمان' : activeView}</h1><p>{activeView === 'پروژه‌ها' ? 'تمام پروژه‌های سازمان را در یک نگاه مدیریت کنید.' : 'سلام مهرداد، اینجا تصویری از وضعیت پروژه‌های سرمایه‌گذاری شماست.'}</p></div>{activeView === 'داشبورد' && <button className="primary" onClick={onCalculate}><Sparkles size={15} /> اجرای محاسبه</button>}</section>;
}

function Dashboard({ projects, onShowProjects }: { projects: Project[]; onShowProjects: () => void }) {
  return <><section className="kpis"><Metric label="پروژه‌های ثبت‌شده" value={String(projects.length).padStart(2, '۰')} unit="پروژه" detail="▲ وضعیت پایدار" /><Metric label="پروژه‌های فعال" value="۰۲" unit="پروژه" detail="▲ ۲ پروژه فعال" /><Metric label="دوره‌های مدل‌سازی" value="۳۰" unit="دوره" detail="مدل‌سازی سالانه" /><Metric label="نیاز به بررسی" value="۰۳" unit="مورد" detail="● کنترل ورودی‌ها" /></section><section className="dashboard-grid"><div className="card chart-card"><div className="card-head"><div><h3>روند ارزش‌گذاری سبد</h3><small>نمایش نمونه تا اتصال موتور محاسبات</small></div></div><div className="chart"><svg viewBox="0 0 760 220" preserveAspectRatio="none"><path className="area" d="M0 180 C80 165 80 125 150 145 S245 100 310 125 S405 64 470 92 S550 43 620 65 S700 25 760 38 L760 220 L0 220Z" /><path className="line" d="M0 180 C80 165 80 125 150 145 S245 100 310 125 S405 64 470 92 S550 43 620 65 S700 25 760 38" /></svg></div></div><div className="card"><div className="card-head"><h3>وضعیت تکمیل پروژه‌ها</h3></div><div className="stats">{[['مشخصات پایه','تکمیل شده'],['زمان‌بندی','در انتظار ورود'],['سرمایه‌گذاری','در انتظار ورود'],['محاسبه','آماده‌سازی']].map(([label,value])=><div className="stat" key={label}><span>{label}</span><b>{value}</b></div>)}</div></div></section><section className="card table-card"><div className="card-head"><div><h3>پروژه‌های اخیر</h3><small>آخرین وضعیت پروژه‌های سازمان</small></div><button className="text-btn" onClick={onShowProjects}>مشاهده همه پروژه‌ها <ArrowLeft size={13} /></button></div><table><thead><tr><th>نام پروژه</th><th>حوزه فعالیت</th><th>افق زمانی</th><th>وضعیت</th></tr></thead><tbody>{projects.slice(0, 3).map((project)=><tr key={project.id}><td>{project.title}</td><td>{project.industry || 'عمومی'}</td><td>{project.constructionPeriods + project.operationPeriods} سال</td><td><label className="success">{project.status === 'DRAFT' ? 'پیش‌نویس' : 'فعال'}</label></td></tr>)}</tbody></table></section></>;
}

function Metric({ label, value, unit, detail }: { label: string; value: string; unit: string; detail: string }) { return <div className="kpi"><span>{label}</span><strong>{value} <small>{unit}</small></strong><em>{detail}</em></div>; }

function ProjectsPage({ projects, onCreateProject, onOpenProject }: { projects: Project[]; onCreateProject: () => void; onOpenProject: (project: Project) => void }) {
  return <div className="projects-page"><div className="projects-toolbar"><div><h2>فهرست پروژه‌ها</h2><p>{projects.length} پروژه در فضای کاری شما</p></div><button className="primary" onClick={onCreateProject}><Plus size={15} /> پروژه جدید</button></div><div className="project-grid">{projects.map((project)=><article className="project-card" key={project.id} onClick={() => onOpenProject(project)}><div className="project-card-top"><div className="project-avatar">{project.title.slice(0, 1)}</div><button className="more" onClick={(event) => event.stopPropagation()}>•••</button></div><h3>{project.title}</h3><p>{project.industry || 'عمومی'} · {project.baseCurrency}</p><div className="project-meta"><span>ساخت: {project.constructionPeriods} سال</span><span>بهره‌برداری: {project.operationPeriods} سال</span></div><div className="project-card-footer"><label className={project.status === 'DRAFT' ? 'warning' : 'success'}>{project.status === 'DRAFT' ? 'پیش‌نویس' : 'فعال'}</label><span>ورود به پروژه ←</span></div></article>)}</div></div>;
}

function ProjectWorkspace({ project, onBack }: { project: Project; onBack: () => void }) {
  const [level, setLevel] = useState(1);
  const [capexRows, setCapexRows] = useState<string[]>([]);
  const [salesRows, setSalesRows] = useState<string[]>([]);
  const [opexRows, setOpexRows] = useState<string[]>([]);
  const [calculationFinished, setCalculationFinished] = useState(false);
  const levels = ['مشخصات و Timeline', 'سرمایه‌گذاری اولیه', 'تولید و فروش', 'هزینه‌های عملیاتی', 'اعتبارسنجی'];
  const renderLevel = () => {
    if (level === 1) return <ProjectDetails project={project} onBack={onBack} />;
    if (level === 2) return <WorkspaceTable title="سرمایه‌گذاری اولیه (CapEx)" description="حداقل یک قلم با عنوان و مبلغ ثبت کنید." columns={['عنوان قلم', 'دسته', 'مبلغ', 'دوره پرداخت']} rows={capexRows} onAdd={() => setCapexRows((rows) => [...rows, ''])} onRowsChange={setCapexRows} />;
    if (level === 3) return <WorkspaceTable title="تولید و فروش" description="حداقل یک محصول یا خدمت با ظرفیت و قیمت ثبت کنید." columns={['محصول / خدمت', 'واحد', 'ظرفیت اسمی', 'قیمت واحد']} rows={salesRows} onAdd={() => setSalesRows((rows) => [...rows, ''])} onRowsChange={setSalesRows} />;
    if (level === 4) return <WorkspaceTable title="هزینه‌های عملیاتی (OpEx)" description="حداقل یک هزینه عملیاتی با مبلغ ثبت کنید." columns={['عنوان هزینه', 'نوع', 'مبنای محاسبه', 'مبلغ']} rows={opexRows} onAdd={() => setOpexRows((rows) => [...rows, ''])} onRowsChange={setOpexRows} />;
    return <ValidationPanel capexReady={capexRows.length > 0} salesReady={salesRows.length > 0} opexReady={opexRows.length > 0} calculationFinished={calculationFinished} onCalculate={() => setCalculationFinished(true)} />;
  };
  return <div className="workspace"><div className="workspace-header"><button className="back-link" onClick={onBack}><ArrowLeft size={14} /> بازگشت به پروژه‌ها</button><div className="eyebrow">PROJECT WORKSPACE / {project.baseCurrency}</div><h2>{project.title}</h2><p>مدل‌سازی مرحله‌ای پروژه</p></div><div className="level-tabs">{levels.map((item, index) => <button key={item} className={level === index + 1 ? 'active' : ''} onClick={() => setLevel(index + 1)}><span>{index + 1}</span>{item}<small>{index === 0 ? 'تکمیل شده' : index < 4 ? 'در انتظار ورود' : 'کنترل نهایی'}</small></button>)}</div>{renderLevel()}</div>;
}

function WorkspaceTable({ title, description, columns, rows, onAdd, onRowsChange }: { title: string; description: string; columns: string[]; rows: string[]; onAdd: () => void; onRowsChange: (rows: string[]) => void }) {
  return <section className="card workspace-table"><div className="card-head"><div><h3>{title}</h3><small>{description}</small></div><button className="primary" onClick={onAdd}><Plus size={15} /> افزودن ردیف</button></div><table><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}<th>وضعیت</th></tr></thead><tbody>{rows.length === 0 ? <tr><td colSpan={columns.length + 1}><div className="table-empty"><FileText size={22} /><b>هنوز داده‌ای ثبت نشده است</b><span>برای شروع، روی «افزودن ردیف» کلیک کنید.</span></div></td></tr> : rows.map((row, index) => <tr key={`${title}-${index}`}><td><input className="table-input" autoFocus={index === rows.length - 1 && row === ''} placeholder="عنوان را وارد کنید" value={row} onChange={(event) => onRowsChange(rows.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} /></td><td><select className="table-input"><option>عمومی</option><option>اصلی</option><option>جانبی</option></select></td><td><input className="table-input" placeholder="مقدار" type="number" /></td><td><input className="table-input" placeholder="مبلغ" type="number" /></td><td><label className={row.trim() ? 'success' : 'warning'}>{row.trim() ? 'آماده' : 'نیازمند تکمیل'}</label></td></tr>)}</tbody></table></section>;
}

function ValidationPanel({ capexReady, salesReady, opexReady, calculationFinished, onCalculate }: { capexReady: boolean; salesReady: boolean; opexReady: boolean; calculationFinished: boolean; onCalculate: () => void }) {
  const checks = [['مشخصات پروژه و Timeline', true], ['حداقل یک قلم سرمایه‌گذاری', capexReady], ['حداقل یک محصول یا خدمت', salesReady], ['ثبت هزینه‌های عملیاتی', opexReady]];
  const passed = checks.filter(([, value]) => value).length;
  const canCalculate = passed === checks.length;
  return <section className="card validation-panel"><div className="card-head"><div><h3>اعتبارسنجی و آماده‌سازی محاسبه</h3><small>تا تکمیل هر چهار کنترل، اجرای محاسبه قفل می‌ماند.</small></div><span className="validation-score">{passed} از {checks.length}</span></div><div className="validation-list">{checks.map(([label, ready]) => <div className="validation-row" key={String(label)}><span className={ready ? 'check passed' : 'check'}>{ready ? '✓' : '!'}</span><b>{label}</b><small>{ready ? 'تأیید شد' : 'نیازمند تکمیل'}</small></div>)}</div>{calculationFinished ? <CalculationDemo /> : <div className="calculate-area"><button className={`calculate-button ${canCalculate ? '' : 'calculate-disabled'}`} disabled={!canCalculate} onClick={onCalculate}><Sparkles size={24} />{canCalculate ? 'اجرای محاسبه' : 'اجرای محاسبه پس از تکمیل ورودی‌ها'}</button><small>موتور محاسبات پس از کنترل نهایی ورودی‌ها اجرا می‌شود.</small></div>}</section>;
}

function CalculationDemo() {
  return <FullResultsDemo />;
  const [tab, setTab] = useState('خلاصه');
  const tabs = ['خلاصه', 'جداول دوره‌ای', 'صورت‌های مالی', 'بدهی و DSCR', 'هشدارها'];
  return <div className="calculation-demo"><div className="calculation-success"><span>✓</span><div><b>محاسبه با موفقیت انجام شد</b><small>Calculation Run #DEMO-001 · داده‌ی نمایشی · ۱۰:۴۲</small></div><strong>SUCCEEDED</strong></div><div className="result-tabs">{tabs.map((item) => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>{item}</button>)}</div>{tab === 'خلاصه' && <><div className="result-grid"><div><small>NPV پروژه</small><b>۶۸۴.۲</b><span>میلیارد ریال</span></div><div><small>IRR پروژه</small><b>۲۴.۶٪</b><span>بازده داخلی</span></div><div><small>دوره بازگشت</small><b>۴.۲</b><span>سال</span></div><div><small>NPV سهام‌دار</small><b>۴۹۱.۸</b><span>میلیارد ریال</span></div><div><small>IRR سهام‌دار</small><b>۳۱.۲٪</b><span>بازده آورده</span></div><div><small>کمترین DSCR</small><b>۱.۳۸×</b><span>دوره بحرانی</span></div></div><div className="results-charts"><div className="cashflow-demo"><div className="cashflow-title"><b>جریان نقدی پروژه</b><small>نمایش دمو بر اساس ورودی‌های نمونه</small></div><div className="cashflow-bars">{['−۱۲۰','−۴۰','۳۵','۷۲','۱۰۴','۱۴۲','۱۸۸'].map((value,index)=><div key={value} className="cashflow-bar"><span style={{height:`${index < 2 ? 28 + index * 12 : 42 + index * 8}px`}}></span><small>{value}</small><em>سال {index}</em></div>)}</div></div><div className="mini-chart"><b>درآمد / EBITDA / سود خالص</b><div className="mini-bars">{[42,58,66,79,91,100].map((height,index)=><span key={index} style={{height:`${height}%`}} />)}</div><small>روند شش‌ساله</small></div></div></>}{tab === 'جداول دوره‌ای' && <ResultTable title="صورت جریان نقدی دوره‌ای" columns={['دوره','درآمد','EBITDA','CapEx','جریان نقدی']} rows={['سال ۰','سال ۱','سال ۲','سال ۳','سال ۴','سال ۵']} />}{tab === 'صورت‌های مالی' && <ResultTable title="خلاصه صورت‌های مالی" columns={['عنوان','سال ۱','سال ۲','سال ۳','سال ۴']} rows={['درآمد','هزینه عملیاتی','استهلاک','EBIT','سود خالص','وجه نقد پایان دوره']} />}{tab === 'بدهی و DSCR' && <ResultTable title="برنامه وام و خدمت بدهی" columns={['دوره','مانده اول دوره','اصل پرداختی','سود','DSCR']} rows={['سال ۱','سال ۲','سال ۳','سال ۴','سال ۵']} />}{tab === 'هشدارها' && <div className="diagnostics"><div className="diagnostic success-diagnostic">✓ همه کنترل‌های ساختاری با موفقیت انجام شد</div><div className="diagnostic warning-diagnostic">! این خروجی نمایشی است و هنوز توسط متخصص مالی تأیید نشده است</div><div className="diagnostic info-diagnostic">i نسخه فرمول: MVP-DEMO-001 · دقت محاسبات: Decimal</div></div>}<button className="recalculate-link" onClick={() => window.location.reload()}>اجرای مجدد محاسبه</button></div>;
}

function FullResultsDemo() {
  const rows = ['سال ۰', 'سال ۱', 'سال ۲', 'سال ۳', 'سال ۴', 'سال ۵'];
  return <div className="calculation-demo"><div className="calculation-success"><span>✓</span><div><b>محاسبه با موفقیت انجام شد</b><small>Calculation Run #DEMO-001 · داده‌ی نمایشی · ۱۰:۴۲</small></div><strong>SUCCEEDED</strong></div><section className="result-section"><div className="result-section-heading"><h3>خلاصه مدیریتی</h3><span>Executive Summary</span></div><div className="result-grid"><div><small>NPV پروژه</small><b>۶۸۴.۲</b><span>میلیارد ریال</span></div><div><small>IRR پروژه</small><b>۲۴.۶٪</b><span>بازده داخلی</span></div><div><small>دوره بازگشت</small><b>۴.۲</b><span>سال</span></div><div><small>NPV سهام‌دار</small><b>۴۹۱.۸</b><span>میلیارد ریال</span></div><div><small>IRR سهام‌دار</small><b>۳۱.۲٪</b><span>بازده آورده</span></div><div><small>کمترین DSCR</small><b>۱.۳۸×</b><span>دوره بحرانی</span></div></div></section><section className="results-charts"><div className="cashflow-demo"><div className="cashflow-title"><b>جریان نقدی پروژه</b><small>نمایش دمو بر اساس ورودی‌های نمونه</small></div><div className="cashflow-bars">{['−۱۲۰','−۴۰','۳۵','۷۲','۱۰۴','۱۴۲','۱۸۸'].map((value,index)=><div key={value} className="cashflow-bar"><span style={{height:`${index < 2 ? 28 + index * 12 : 42 + index * 8}px`}}></span><small>{value}</small><em>سال {index}</em></div>)}</div></div><div className="mini-chart"><b>درآمد / EBITDA / سود خالص</b><div className="mini-bars">{[42,58,66,79,91,100].map((height,index)=><span key={index} style={{height:`${height}%`}} />)}</div><small>روند شش‌ساله</small></div></section><section className="result-section"><div className="result-section-heading"><h3>جداول دوره‌ای</h3><span>Periodic Schedules</span></div><ResultTable title="صورت جریان نقدی دوره‌ای" columns={['دوره','درآمد','EBITDA','CapEx','جریان نقدی']} rows={rows} /><ResultTable title="خلاصه صورت‌های مالی" columns={['عنوان','سال ۱','سال ۲','سال ۳','سال ۴']} rows={['درآمد','هزینه عملیاتی','استهلاک','EBIT','سود خالص','وجه نقد پایان دوره']} /><ResultTable title="برنامه وام و خدمت بدهی" columns={['دوره','مانده اول دوره','اصل پرداختی','سود','DSCR']} rows={rows.slice(1)} /></section><section className="result-section"><div className="result-section-heading"><h3>هشدارها و کنترل‌ها</h3><span>Diagnostics</span></div><div className="diagnostics"><div className="diagnostic success-diagnostic">✓ همه کنترل‌های ساختاری با موفقیت انجام شد</div><div className="diagnostic warning-diagnostic">! این خروجی نمایشی است و هنوز توسط متخصص مالی تأیید نشده است</div><div className="diagnostic info-diagnostic">i نسخه فرمول: MVP-DEMO-001 · دقت محاسبات: Decimal</div></div></section><button className="recalculate-link" onClick={() => window.location.reload()}>اجرای مجدد محاسبه</button></div>;
}

function ResultTable({ title, columns, rows }: { title: string; columns: string[]; rows: string[] }) { return <div className="result-table-wrap"><div className="result-table-title"><b>{title}</b><small>واحد: میلیون ریال</small></div><table><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{rows.map((row, rowIndex) => <tr key={row}>{columns.map((_, columnIndex) => <td key={columnIndex}>{columnIndex === 0 ? row : (columnIndex + rowIndex) * 42 + '٬۰۰۰'}</td>)}</tr>)}</tbody></table></div>; }

function ProjectDetails({ project, onBack }: { project: Project; onBack: () => void }) {
  const construction = Array.from({ length: project.constructionPeriods }, (_, index) => ({ label: `سال ${index + 1}`, type: 'ساخت' }));
  const operation = Array.from({ length: project.operationPeriods }, (_, index) => ({ label: `سال ${project.constructionPeriods + index + 1}`, type: 'بهره‌برداری' }));
  const periods = [...construction, ...operation];

  return <div className="project-details"><button className="back-link" onClick={onBack}><ArrowLeft size={14} /> بازگشت به پروژه‌ها</button><div className="detail-hero"><div><div className="eyebrow">PROJECT / {project.baseCurrency}</div><h2>{project.title}</h2><p>{project.industry || 'عمومی'} · پروژه {project.status === 'DRAFT' ? 'پیش‌نویس' : 'فعال'}</p></div><span className="success detail-status">مشخصات پایه تکمیل شده</span></div><div className="detail-grid"><section className="card detail-panel"><div className="card-head"><div><h3>زمان‌بندی پروژه</h3><small>{periods.length} دوره سالانه بر اساس اطلاعات پایه</small></div></div><div className="timeline">{periods.map((period, index) => <div className="timeline-item" key={period.label}><div className={`timeline-dot ${period.type === 'ساخت' ? 'construction' : 'operation'}`}>{index + 1}</div><div><b>{period.label}</b><small>{period.type}</small></div></div>)}</div></section><aside className="card detail-panel"><div className="card-head"><h3>وضعیت تکمیل اطلاعات</h3></div><div className="completion"><div className="completion-ring">۲۵٪</div><div><b>شروع مدل‌سازی</b><p>برای اجرای محاسبه، اطلاعات سرمایه‌گذاری و فروش را تکمیل کنید.</p></div></div><div className="detail-check"><span>مشخصات پایه</span><b>✓ تکمیل شده</b></div><div className="detail-check muted"><span>سرمایه‌گذاری اولیه</span><b>در انتظار ورود</b></div><div className="detail-check muted"><span>تولید و فروش</span><b>در انتظار ورود</b></div></aside></div></div>;
}

function ProjectModal({ form, onChange, onClose, onSubmit }: { form: ProjectForm; onChange: (field: keyof ProjectForm, value: string) => void; onClose: () => void; onSubmit: (event: React.FormEvent<HTMLFormElement>) => void }) {
  return <div className="modal-backdrop" onClick={onClose}><form className="modal" onClick={(event) => event.stopPropagation()} onSubmit={onSubmit}><div className="modal-head"><div><div className="eyebrow">PROJECT SETUP / ۰۱</div><h2>ایجاد پروژه جدید</h2><p>مشخصات پایه پروژه را ثبت کنید.</p></div><button type="button" className="close" onClick={onClose}>×</button></div><Field label="عنوان پروژه" value={form.title} placeholder="مثلاً نیروگاه خورشیدی کویر" onChange={(value) => onChange('title', value)} /><Field label="حوزه فعالیت" value={form.industry} placeholder="مثلاً انرژی، صنعت، املاک" onChange={(value) => onChange('industry', value)} /><div className="form-grid"><label>ارز پایه<select value={form.baseCurrency} onChange={(event) => onChange('baseCurrency', event.target.value)}><option>IRR</option><option>EUR</option><option>USD</option></select></label><Field label="دوره ساخت" type="number" value={form.constructionPeriods} onChange={(value) => onChange('constructionPeriods', value)} /><Field label="دوره بهره‌برداری" type="number" value={form.operationPeriods} onChange={(value) => onChange('operationPeriods', value)} /></div><div className="modal-actions"><button type="button" className="muted-btn" onClick={onClose}>انصراف</button><button className="primary"><Plus size={15} /> ثبت پروژه</button></div></form></div>;
}

function Field({ label, value, placeholder, type = 'text', onChange }: { label: string; value: string; placeholder?: string; type?: string; onChange: (value: string) => void }) { return <label>{label}<input type={type} min={type === 'number' ? 0 : undefined} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} /></label>; }

function EmptyModule() { return <div className="empty"><h2>ماژول در حال آماده‌سازی</h2><p>ساختار React و NestJS آماده است.</p></div>; }
