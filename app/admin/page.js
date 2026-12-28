'use client';

import { AUTO_KINDS } from '@/lib/stats';
import { sizedUrl } from '@/lib/images';
import { useEffect, useState } from 'react';
import { WORD_COLORS, mergeSettings } from '@/lib/defaults';
import PortfolioVideo from '@/components/PortfolioVideo';
import { formatAmount, invoiceTotals, contractTotal } from '@/lib/invoiceMath';
import ReportsTab from '@/components/admin/ReportsTab';
import CrmTab from '@/components/admin/CrmTab';
import PricingTab from '@/components/admin/PricingTab';
import AnalyticsTab from '@/components/admin/AnalyticsTab';
import WebsitesTab from '@/components/admin/WebsitesTab';
import ClientProfile from '@/components/admin/ClientProfile';
import ImageUpload from '@/components/admin/ImageUpload';
import Field from '@/components/admin/Field';
import BulkPhotoUpload from '@/components/admin/BulkPhotoUpload';
import ThemeToggle from '@/components/site/ThemeToggle';
import { statusOf } from '@/lib/contentPosts';

const CATEGORIES = ['Branding', 'Video', 'Social Media', 'Motion', 'Campaigns'];
const METHOD_LABELS = { whatsapp: 'WhatsApp', email: 'Email', call: 'Phone call' };
const TAB_TITLES = {
  overview: 'Overview',
  analytics: 'Analytics',
  projects: 'Projects',
  websites: 'Websites',
  clients: 'Clients',
  messages: 'Messages',
  crm: 'CRM',
  invoices: 'Invoices',
  plans: 'Plans',
  contracts: 'Contracts',
  reports: 'Reports',
  content: 'Content',
  promptlab: 'Prompt Lab',
  settings: 'Site Content',
  pricing: 'Prices',
  users: 'Users',
  account: 'My Account',
};
const TAB_SUB = {
  overview: 'A quick look at your site at a glance.',
  analytics: 'Who visits the site, from where, on what — and who taps WhatsApp.',
  projects: 'Case studies shown in the hero gallery and portfolio.',
  websites: 'Sites and platforms you built — shown on the /web page with their live links.',
  clients: 'The brands in the homepage clients bar — each one groups its projects on the site.',
  messages: 'Messages sent from your contact form.',
  crm: 'Every lead from first contact to signed client — drag them along the pipeline and never miss a follow-up.',
  invoices: 'Branded invoices you can send to clients as a PDF.',
  plans: 'Reusable pricing plans you can send to clients as a PDF. Pick one, edit, or create a new one.',
  contracts: 'Agreements for clients or team members — deliverables, total and terms — saved and exportable as a PDF.',
  reports: 'Monthly performance reports for retainer clients — enter this month’s numbers, preview the 6-page report and export it as a PDF.',
  content: 'The content calendar — plan each post, write its caption and design brief, and export the brief as an image for the designer.',
  settings: 'Edit every piece of text on your homepage, in both languages.',
  pricing: 'The packages, prices and discounts on the public price page — in both languages.',
  users: 'Add people to the admin and control exactly what each of them can see and edit.',
  account: 'Change your own username and password.',
};
// Site Content's panels, as [chip label, start of the panel's own heading].
// Matched on the heading text so the panels themselves need no ids.
const CONTENT_SECTIONS = [
  ['Brand', 'Brand'],
  ['Hero', 'Hero'],
  ['Teachers', 'Teachers section'],
  ['Services', 'Services'],
  ['Headings', 'Sections headings'],
  ['Portfolio', 'Portfolio page'],
  ['Impact', 'Our Impact'],
  ['About', 'About section'],
  ['About page', 'About page'],
  ['Contact page', 'Contact page'],
  ['Call to action', 'Call to action'],
  ['Footer', 'Footer'],
  ['Social', 'Contact & social'],
];
function jumpToContentSection(heading) {
  const h = [...document.querySelectorAll('.content-editor .panel-head h3')].find((el) => el.textContent.trim().startsWith(heading));
  h?.closest('.panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// wa.me wants the number in international form with digits only. Numbers
// typed the local Egyptian way (01xxxxxxxxx) get the 20 country code; one
// already written with a + or a country code is left as it is.
function whatsappNumber(phone) {
  const digits = String(phone).replace(/[^0-9]/g, '');
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0')) return `20${digits.slice(1)}`;
  return digits;
}

const TAB_ICONS = { overview: '◎', analytics: '◔', projects: '▤', websites: '⌘', clients: '❏', messages: '✉', crm: '⇉', invoices: '▥', plans: '¤', contracts: '§', reports: '◨', content: '✦', promptlab: '✺', settings: '✎', pricing: '£', users: '☺', account: '⚿' };
// each section's colour: its icon in the sidebar when it's the open one
const TAB_COLORS = { overview: 'var(--acid)', analytics: 'var(--aqua)', projects: 'var(--tangerine)', websites: 'var(--magenta)', clients: 'var(--aqua)', messages: 'var(--magenta)', crm: 'var(--cobalt)', content: 'var(--violet)', promptlab: 'var(--acid)', invoices: 'var(--acid)', plans: 'var(--aqua)', contracts: 'var(--tangerine)', reports: 'var(--cobalt)', settings: 'var(--magenta)', pricing: 'var(--acid)', users: 'var(--violet)', account: 'var(--acid)' };
// the colour cards' and folders' brand characters, in turn
const BLOCK_FACES = ['02', '07', '05', '09', '03', '04', '01', '08', '10', '06'];
// What the search box looks through: the visible tab's own records.
const SEARCHABLE = ['projects', 'clients', 'messages', 'crm', 'invoices', 'plans', 'contracts', 'users'];
function matches(query, ...fields) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => String(f ?? '').toLowerCase().includes(q));
}
// Every tab except 'overview' is gated by a matching permission key. 'overview'
// has no key here — it's always shown to any logged-in user. 'users' isn't
// permission-based at all (owner-only, checked separately from `permissions`).
const TAB_GROUPS = [
  { label: 'Manage', tabs: ['overview', 'crm', 'projects', 'websites', 'clients', 'messages'] },
  { label: 'Content', tabs: ['content', 'promptlab'] },
  { label: 'Documents', tabs: ['invoices', 'plans', 'contracts'] },
  { label: 'Reports', tabs: ['analytics', 'reports'] },
  { label: 'Configure', tabs: ['settings', 'pricing'] },
];
// tabs that are whole pages of their own, opened in a new browser tab
const EXTERNAL_TABS = { content: '/admin/content', promptlab: '/prompt-lab' };
const TAB_PERMISSION_KEY = { promptlab: 'content', pricing: 'settings', analytics: 'reports', websites: 'projects' };
const PERMISSION_LABELS = { projects: 'Projects', clients: 'Clients', messages: 'Messages', crm: 'CRM (leads)', invoices: 'Invoices', plans: 'Plans', contracts: 'Contracts', reports: 'Reports', content: 'Content calendar', settings: 'Site Content' };
const PERMISSIONS = Object.keys(PERMISSION_LABELS);
const EMPTY_PERMISSIONS = Object.fromEntries(PERMISSIONS.map((p) => [p, false]));
const EMPTY_USER = { username: '', password: '', permissions: { ...EMPTY_PERMISSIONS } };
const EMPTY_INVOICE = { clientId: '', clientName: '', projectName: '', currency: 'LE', discount: '', sections: [{ title: '', price: '', items: [''] }], status: 'draft', issueDate: '', dueDate: '' };
const INVOICE_STATUS_LABELS = { draft: 'Draft', sent: 'Sent', paid: 'Paid', overdue: 'Overdue' };
const EMPTY_PLAN = { name: '', description: '', price: '', currency: 'LE', cycle: '', items: [''] };
const EMPTY_CONTRACT = { title: '', partyType: 'client', clientId: '', partyName: '', role: '', startDate: '', endDate: '', currency: 'LE', items: [{ label: '', quantity: '', amount: '' }], terms: '', notes: '' };

// Preloaded example plans shown in the empty state — one click adds them all
// as real plans the user can then edit or delete. Not auto-inserted; the user
// has to opt in from the empty-state prompt.
const EXAMPLE_PLANS = [
  {
    name: 'Social Media Management',
    description: 'Facebook · Instagram · YouTube',
    price: '6,000',
    currency: 'LE',
    cycle: 'month',
    items: [
      'Full page management across Facebook, Instagram, and YouTube',
      'Monthly content plan tailored to your brand',
      'Post design and creative production',
      'Copywriting, captions, and hashtags',
      'Scheduling and community engagement',
      'Monthly performance report',
    ],
  },
  {
    name: 'Brand Identity Package',
    description: 'A complete brand system, ready to roll out.',
    price: '12,000',
    currency: 'LE',
    cycle: '',
    items: [
      'Logo design and variations',
      'Brand color palette',
      'Typography system',
      'Brand guidelines document',
      'Source files (AI, SVG, PDF, PNG)',
    ],
  },
  {
    name: 'Logo Animation',
    description: 'Motion version of your logo for video intros and reels.',
    price: '1,500',
    currency: 'LE',
    cycle: '',
    items: [
      'Landscape version (16:9)',
      'Portrait version (9:16)',
      'MP4 exports',
      'Transparent background',
    ],
  },
];

function fmtDate(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Effective status of an invoice: 'paid' | 'overdue' | 'sent' | 'draft'.
// 'overdue' is derived (a sent invoice whose due date has passed), never stored.
function invoiceStatus(inv) {
  if (inv.status === 'paid') return 'paid';
  if (inv.status === 'sent' && inv.dueDate) {
    const due = new Date(inv.dueDate);
    if (!isNaN(due) && due < new Date(new Date().toDateString())) return 'overdue';
  }
  return inv.status || 'draft';
}

function isCurrentMonth(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return false;
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

// A client contract is "active" when today falls within its start/end window;
// a missing start counts as already-started, a missing end as open-ended.
function isContractActive(c) {
  if (c.partyType === 'employee') return false;
  const today = new Date(new Date().toDateString());
  if (c.startDate) {
    const s = new Date(c.startDate);
    if (!isNaN(s) && s > today) return false;
  }
  if (c.endDate) {
    const e = new Date(c.endDate);
    if (!isNaN(e) && e < today) return false;
  }
  return true;
}

// Sends one save/delete and hands back the server's JSON, or null once the
// person has been told it failed. The handlers used to take any response as
// success: a rejected save (session expired, a validation error) closed the
// form, dropped what was typed and put the error object into the list as if
// it were a record — and a failed Site Content save reset the whole form to
// the defaults while showing "Saved ✓".
async function sendJson(url, method, body, what) {
  try {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      alert(`${what} failed — ${res.status === 401 ? 'you’ve been signed out. Sign in again and retry' : data.error || 'try again'}.`);
      return null;
    }
    return data;
  } catch {
    alert(`${what} failed — check your connection and try again.`);
    return null;
  }
}

// The PDF downloads run in the browser; if one throws, say so instead of the
// button quietly going back to "Download PDF" with nothing downloaded.
function reportDownloadError(err) {
  console.error('[admin] PDF export failed', err);
  alert('The PDF couldn’t be made — try again.');
}


// Links an invoice/contract to an existing client record. Picking one calls
// onPick(client); the caller sets clientId + copies the name into its own
// free-text name field (which stays editable — hand-editing it unlinks again).
function ClientPickSelect({ clients, value, onPick }) {
  if (!clients.length) return null;
  return (
    <select
      className="client-pick-select"
      aria-label="Link to a saved client"
      value={value || ''}
      onChange={(e) => {
        const c = clients.find((cl) => cl.id === e.target.value);
        onPick(c || null);
      }}
    >
      <option value="">Link to a saved client…</option>
      {clients.map((c) => (
        <option key={c.id} value={c.id}>{c.name}</option>
      ))}
    </select>
  );
}

export default function AdminPage() {
  // 'checking' | 'needsSetup' | 'loggedOut' | 'loggedIn'
  const [authStatus, setAuthStatus] = useState('checking');
  const [currentUser, setCurrentUser] = useState(null);
  const [permissions, setPermissions] = useState(EMPTY_PERMISSIONS);
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authPasswordConfirm, setAuthPasswordConfirm] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [users, setUsers] = useState([]);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [userForm, setUserForm] = useState(EMPTY_USER);
  const [userFormError, setUserFormError] = useState('');

  const [accountUsername, setAccountUsername] = useState('');
  const [accountPassword, setAccountPassword] = useState('');
  const [accountSaved, setAccountSaved] = useState(false);
  const [accountError, setAccountError] = useState('');
  const [importBusy, setImportBusy] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [importError, setImportError] = useState('');

  const [tab, setTab] = useState('overview');
  // the top bar's search, over whichever tab is open (cleared on a switch)
  const [query, setQuery] = useState('');
  // Invoices tab: which status is shown ('all' or an invoiceStatus() value)
  const [invoiceFilter, setInvoiceFilter] = useState('all');
  // the content plan's posts, for the overview's "coming up" list
  const [posts, setPosts] = useState([]);
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [messages, setMessages] = useState([]);
  const [settingsForm, setSettingsForm] = useState(() => mergeSettings({}));
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [editLang, setEditLang] = useState('en');

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  // Projects tab: null = the grid of client folders; otherwise the key of the
  // folder that's open (a client id, or 'unassigned').
  const [projectFolder, setProjectFolder] = useState(null);
  const [bulkCategory, setBulkCategory] = useState('Branding');
  // ids ticked in the open folder, for "Delete selected"
  const [selectedProjectIds, setSelectedProjectIds] = useState([]);
  const [projectForm, setProjectForm] = useState({ title: '', category: 'Branding', clientId: '', client: '', work: '', image: '', video: '', orientation: 'auto', status: 'live' });
  const [fetchingTitle, setFetchingTitle] = useState(false);
  const [titleFetchError, setTitleFetchError] = useState(false);

  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [editingClientId, setEditingClientId] = useState(null);
  const [clientForm, setClientForm] = useState({ name: '', logo: '', cardImage: '' });
  const [clientDetailId, setClientDetailId] = useState(null);
  // bumped by the top bar's "+ New lead", which the CRM tab listens for
  const [newLeadSignal, setNewLeadSignal] = useState(0);

  const [invoices, setInvoices] = useState([]);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [editingInvoiceId, setEditingInvoiceId] = useState(null);
  const [invoiceForm, setInvoiceForm] = useState(EMPTY_INVOICE);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState(null);

  const [plans, setPlans] = useState([]);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [planForm, setPlanForm] = useState(EMPTY_PLAN);
  const [downloadingPlanId, setDownloadingPlanId] = useState(null);
  const [seedingPlans, setSeedingPlans] = useState(false);

  const [proposalModalOpen, setProposalModalOpen] = useState(false);
  const [proposalPlan, setProposalPlan] = useState(null);
  const [proposalClientName, setProposalClientName] = useState('');
  const [downloadingProposal, setDownloadingProposal] = useState(false);

  const [contracts, setContracts] = useState([]);
  // which side of the Contracts tab is showing: 'client' or 'team'
  const [contractView, setContractView] = useState('client');
  const [contractModalOpen, setContractModalOpen] = useState(false);
  const [editingContractId, setEditingContractId] = useState(null);
  const [contractForm, setContractForm] = useState(EMPTY_CONTRACT);
  const [downloadingContractId, setDownloadingContractId] = useState(null);

  async function fetchJsonSafe(url, fallback) {
    try {
      const res = await fetch(url);
      if (!res.ok) return fallback;
      return await res.json();
    } catch {
      return fallback;
    }
  }

  async function checkSession() {
    const res = await fetch('/api/auth/me');
    await applySession(await res.json());
  }

  // Split from checkSession so the first load can set state from a promise
  // callback (below) rather than from the effect body itself.
  async function applySession(data) {
    if (data.needsSetup) {
      setAuthStatus('needsSetup');
      return;
    }
    if (!data.user) {
      setAuthStatus('loggedOut');
      return;
    }
    setCurrentUser(data.user);
    setPermissions(data.permissions);
    setAccountUsername(data.user.username);
    setAuthStatus('loggedIn');
    await loadAll(data.permissions);
    if (data.user.role === 'owner') await loadUsers();
  }

  async function loadAll(perms) {
    const [p, c, m, s, inv, pl, con, cp] = await Promise.all([
      perms.projects ? fetchJsonSafe('/api/projects', []) : Promise.resolve([]),
      perms.clients ? fetchJsonSafe('/api/clients', []) : Promise.resolve([]),
      perms.messages ? fetchJsonSafe('/api/messages', []) : Promise.resolve([]),
      perms.settings ? fetchJsonSafe('/api/settings', {}) : Promise.resolve({}),
      perms.invoices ? fetchJsonSafe('/api/invoices', []) : Promise.resolve([]),
      perms.plans ? fetchJsonSafe('/api/plans', []) : Promise.resolve([]),
      perms.contracts ? fetchJsonSafe('/api/contracts', []) : Promise.resolve([]),
      perms.content ? fetchJsonSafe('/api/content', { posts: [] }) : Promise.resolve({ posts: [] }),
    ]);
    setProjects(p);
    setClients(c);
    setMessages(m);
    setSettingsForm(mergeSettings(s));
    setInvoices(inv);
    setPlans(Array.isArray(pl) ? pl : []);
    setContracts(Array.isArray(con) ? con : []);
    setPosts(Array.isArray(cp?.posts) ? cp.posts : []);
  }

  function goTab(key) {
    setTab(key);
    setQuery('');
  }

  async function loadUsers() {
    const list = await fetchJsonSafe('/api/users', []);
    setUsers(Array.isArray(list) ? list : []);
  }

  // Escape closes whichever form is open — the same as its Cancel button
  // (nothing is saved). Only one of these is ever open at a time.
  useEffect(() => {
    function onKey(e) {
      if (e.key !== 'Escape') return;
      setUserModalOpen(false);
      setProjectModalOpen(false);
      setClientModalOpen(false);
      setInvoiceModalOpen(false);
      setPlanModalOpen(false);
      setProposalModalOpen(false);
      setContractModalOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // On a phone the sections sit in one sideways-scrolling row (globals.css),
  // so the current one can be off-screen — bring it into view on change.
  useEffect(() => {
    document.querySelector('.side-links .side-link.active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [tab]);

  // The first session check on mount. Kept after every function it reaches
  // (checkSession → loadAll/loadUsers), and it only touches state once the
  // request has come back, never synchronously inside the effect.
  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) applySession(data);
      })
      .catch(() => {
        if (!cancelled) setAuthStatus('loggedOut');
      });
    return () => {
      cancelled = true;
    };
    // mount-only: re-checking the session on every render would log people out mid-edit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- settings field setters ----
  const locVal = (key) => settingsForm[key]?.[editLang] ?? '';
  function setNeutral(key) {
    return (e) => setSettingsForm((f) => ({ ...f, [key]: e.target.value }));
  }
  function setLoc(key) {
    return (e) => setSettingsForm((f) => ({ ...f, [key]: { ...f[key], [editLang]: e.target.value } }));
  }
  function updateWordText(idx, value) {
    setSettingsForm((f) => ({
      ...f,
      heroWords: f.heroWords.map((w, i) => (i === idx ? { ...w, text: { ...w.text, [editLang]: value } } : w)),
    }));
  }
  function updateWordColor(idx, value) {
    setSettingsForm((f) => ({ ...f, heroWords: f.heroWords.map((w, i) => (i === idx ? { ...w, color: value } : w)) }));
  }
  function addWord() {
    setSettingsForm((f) => ({ ...f, heroWords: [...f.heroWords, { text: { en: '', ar: '' }, color: 'var(--orange-soft)' }] }));
  }
  function removeWord(idx) {
    setSettingsForm((f) => ({ ...f, heroWords: f.heroWords.filter((_, i) => i !== idx) }));
  }
  function updateService(idx, field, value) {
    setSettingsForm((f) => ({
      ...f,
      services: f.services.map((s, i) => (i === idx ? { ...s, [field]: { ...s[field], [editLang]: value } } : s)),
    }));
  }
  function updateServiceNeutral(idx, field, value) {
    setSettingsForm((f) => ({
      ...f,
      services: f.services.map((s, i) => (i === idx ? { ...s, [field]: value } : s)),
    }));
  }
  function addService() {
    setSettingsForm((f) => ({ ...f, services: [...f.services, { title: { en: '', ar: '' }, desc: { en: '', ar: '' }, stat: '', showStat: false, image: '', tab: { en: '', ar: '' }, statLabel: { en: '', ar: '' }, points: { en: '', ar: '' } }] }));
  }
  function removeService(idx) {
    setSettingsForm((f) => ({ ...f, services: f.services.filter((_, i) => i !== idx) }));
  }
  function updateImpact(idx, field, value) {
    setSettingsForm((f) => ({
      ...f,
      impact: f.impact.map((it, i) => (i === idx ? { ...it, [field]: { ...it[field], [editLang]: value } } : it)),
    }));
  }
  function updateImpactNeutral(idx, field, value) {
    setSettingsForm((f) => ({
      ...f,
      impact: f.impact.map((it, i) => (i === idx ? { ...it, [field]: value } : it)),
    }));
  }
  function addImpact() {
    setSettingsForm((f) => ({ ...f, impact: [...f.impact, { kind: 'custom', show: true, value: '', color: 'var(--violet)', label: { en: '', ar: '' }, sub: { en: '', ar: '' } }] }));
  }
  function removeImpact(idx) {
    setSettingsForm((f) => ({ ...f, impact: f.impact.filter((_, i) => i !== idx) }));
  }

  function resetAuthForm() {
    setAuthUsername('');
    setAuthPassword('');
    setAuthPasswordConfirm('');
    setAuthError('');
  }

  async function doSetup(e) {
    e.preventDefault();
    setAuthError('');
    if (authPassword !== authPasswordConfirm) {
      setAuthError("Passwords don't match");
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: authUsername, password: authPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Something went wrong');
        return;
      }
      resetAuthForm();
      await checkSession();
    } catch {
      setAuthError('Couldn’t reach the server — check your connection and try again.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function doLogin(e) {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: authUsername, password: authPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Something went wrong');
        return;
      }
      resetAuthForm();
      await checkSession();
    } catch {
      setAuthError('Couldn’t reach the server — check your connection and try again.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function doLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthStatus('loggedOut');
    setCurrentUser(null);
    setPermissions(EMPTY_PERMISSIONS);
    setTab('overview');
    resetAuthForm();
  }

  // ---- users (owner managing other people's access) ----
  function openUserModal(user) {
    if (user) {
      setEditingUserId(user.id);
      setUserForm({ username: user.username, password: '', permissions: { ...EMPTY_PERMISSIONS, ...(user.permissions || {}) } });
    } else {
      setEditingUserId(null);
      setUserForm(EMPTY_USER);
    }
    setUserFormError('');
    setUserModalOpen(true);
  }
  function toggleUserPermission(key) {
    setUserForm((f) => ({ ...f, permissions: { ...f.permissions, [key]: !f.permissions[key] } }));
  }
  async function saveUser(e) {
    e.preventDefault();
    setUserFormError('');
    if (!editingUserId && userForm.password.length < 8) {
      setUserFormError('Password must be at least 8 characters');
      return;
    }
    const payload = { username: userForm.username, permissions: userForm.permissions };
    if (userForm.password) payload.password = userForm.password;
    const res = await fetch(editingUserId ? `/api/users/${editingUserId}` : '/api/users', {
      method: editingUserId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setUserFormError(data.error || 'Something went wrong');
      return;
    }
    if (editingUserId) {
      setUsers((prev) => prev.map((u) => (u.id === editingUserId ? data : u)));
    } else {
      setUsers((prev) => [...prev, data]);
    }
    setUserModalOpen(false);
  }
  async function deleteUser(id) {
    if (!confirm('Remove this person from the admin? They will lose access immediately.')) return;
    if (!(await sendJson(`/api/users/${id}`, 'DELETE', undefined, 'Removing this person'))) return;
    setUsers((prev) => prev.filter((u) => u.id !== id));
  }

  // ---- my account (any logged-in user changing their own credentials) ----
  async function saveAccount(e) {
    e.preventDefault();
    setAccountError('');
    if (accountPassword && accountPassword.length < 8) {
      setAccountError('Password must be at least 8 characters');
      return;
    }
    const payload = { username: accountUsername };
    if (accountPassword) payload.password = accountPassword;
    const res = await fetch(`/api/users/${currentUser.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setAccountError(data.error || 'Something went wrong');
      return;
    }
    setCurrentUser(data);
    setAccountUsername(data.username);
    setAccountPassword('');
    setAccountSaved(true);
    setTimeout(() => setAccountSaved(false), 3500);
  }

  // Overwrites this deployment's data with whatever's in the uploaded backup
  // file (see app/api/admin/import-data/route.js) — a real "are you sure",
  // not just a disabled-until-confirmed button, since there's no undo.
  async function handleImportFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ''; // let picking the same file again re-trigger onChange
    if (!file) return;
    if (!confirm(`Import "${file.name}"? This replaces every project, client, invoice, contract and report currently on this site — there's no undo.`)) return;
    setImportBusy(true);
    setImportError('');
    setImportResult(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch('/api/admin/import-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Import failed');
      setImportResult(data.imported);
    } catch (err) {
      setImportError(err.message || 'Could not read that file');
    }
    setImportBusy(false);
  }

  function openProjectModal(project, presetClient = null) {
    if (project) {
      setEditingProjectId(project.id);
      setProjectForm({
        title: project.title,
        category: project.category,
        clientId: project.clientId || '',
        client: project.client,
        work: project.work,
        image: project.image || '',
        video: project.video || '',
        orientation: project.orientation || 'auto',
        status: project.status,
      });
    } else {
      setEditingProjectId(null);
      setProjectForm({
        title: '', category: 'Branding',
        clientId: presetClient?.id || '', client: presetClient?.name || '',
        work: '', image: '', video: '', orientation: 'auto', status: 'live',
      });
    }
    setTitleFetchError(false);
    setProjectModalOpen(true);
  }

  async function saveProject(e) {
    e.preventDefault();
    if (editingProjectId) {
      const updated = await sendJson(`/api/projects/${editingProjectId}`, 'PUT', projectForm, 'Saving the project');
      if (!updated) return;
      setProjects((prev) => prev.map((p) => (p.id === editingProjectId ? updated : p)));
    } else {
      const created = await sendJson('/api/projects', 'POST', projectForm, 'Saving the project');
      if (!created) return;
      setProjects((prev) => [created, ...prev]);
    }
    setProjectModalOpen(false);
  }

  // Pulls the video's own title (og:title) via /api/video-title and fills
  // the Title field with its first few words — never overwrites silently,
  // only runs when the admin explicitly clicks the button.
  async function fetchTitleFromVideo() {
    if (!projectForm.video.trim()) return;
    setFetchingTitle(true);
    setTitleFetchError(false);
    try {
      const res = await fetch(`/api/video-title?url=${encodeURIComponent(projectForm.video.trim())}`);
      const data = await res.json();
      if (data.title) {
        setProjectForm((f) => ({ ...f, title: data.title }));
      } else {
        setTitleFetchError(true);
      }
    } catch {
      setTitleFetchError(true);
    } finally {
      setFetchingTitle(false);
    }
  }

  async function deleteProject(id) {
    if (!confirm('Delete this project? This cannot be undone.')) return;
    const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
    // only take it off the list once the server has actually removed it —
    // otherwise it would vanish here and quietly still be on the site
    if (!res.ok) {
      alert('Deleting failed — the project is still there. Try again.');
      return;
    }
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setSelectedProjectIds((prev) => prev.filter((x) => x !== id));
  }

  // Which client folder a project belongs to — the same rule the site uses to
  // group work: its linked client, else a client whose name it carries, else
  // "unassigned".
  function projectFolderKey(p) {
    if (p.clientId && clients.some((c) => c.id === p.clientId)) return p.clientId;
    const byName = p.client && clients.find((c) => c.name === p.client);
    return byName ? byName.id : 'unassigned';
  }

  // Up/down inside a folder: swaps the project with the next one of the SAME
  // client in the overall order, which is what the portfolio page reads.
  function moveProjectInFolder(id, dir) {
    const inFolder = projects.filter((p) => projectFolderKey(p) === projectFolder);
    const pos = inFolder.findIndex((p) => p.id === id);
    const other = inFolder[pos + dir];
    if (!other) return;
    const a = projects.findIndex((p) => p.id === id);
    const b = projects.findIndex((p) => p.id === other.id);
    moveProjectTo(a, b);
  }
  async function moveProjectTo(index, target) {
    const before = projects;
    const next = [...projects];
    [next[index], next[target]] = [next[target], next[index]];
    setProjects(next);
    // put the list back if the server didn't take the new order, so the
    // admin never shows an order the site isn't using
    if (!(await sendJson('/api/projects/reorder', 'POST', { ids: next.map((p) => p.id) }, 'Saving the new order'))) {
      setProjects(before);
    }
  }

  function openProjectFolder(key) {
    setProjectFolder(key);
    setSelectedProjectIds([]);
  }
  function toggleProjectSelected(id) {
    setSelectedProjectIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }
  // Several at once goes to the server as ONE request (DELETE /api/projects
  // with the ids), so the deletions can't overwrite each other.
  async function deleteSelectedProjects() {
    const ids = selectedProjectIds;
    if (ids.length === 0) return;
    if (!confirm(`Delete ${ids.length} project${ids.length === 1 ? '' : 's'}? This cannot be undone.`)) return;
    const res = await fetch('/api/projects', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids }),
    });
    if (!res.ok) {
      alert('Deleting failed — nothing was removed. Try again.');
      return;
    }
    setProjects((prev) => prev.filter((p) => !ids.includes(p.id)));
    setSelectedProjectIds([]);
  }

  // One uploaded photo becomes one untitled project of the open folder's client.
  async function createPhotoProject(url) {
    const client = clients.find((c) => c.id === projectFolder) || null;
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: '', category: bulkCategory, clientId: client?.id || '', client: client?.name || '',
        image: url, status: 'live',
      }),
    });
    if (!res.ok) throw new Error('saving the project failed');
    const created = await res.json();
    setProjects((prev) => [created, ...prev]);
  }

  function openClientModal(client) {
    if (client) {
      setEditingClientId(client.id);
      setClientForm({ name: client.name, logo: client.logo || '', cardImage: client.cardImage || '' });
    } else {
      setEditingClientId(null);
      setClientForm({ name: '', logo: '', cardImage: '' });
    }
    setClientModalOpen(true);
  }

  async function saveClient(e) {
    e.preventDefault();
    if (!clientForm.name.trim()) return;
    if (editingClientId) {
      const updated = await sendJson(`/api/clients/${editingClientId}`, 'PUT', clientForm, 'Saving the client');
      if (!updated) return;
      setClients((prev) => prev.map((c) => (c.id === editingClientId ? updated : c)));
    } else {
      const created = await sendJson('/api/clients', 'POST', clientForm, 'Saving the client');
      if (!created) return;
      setClients((prev) => [created, ...prev]);
    }
    setClientModalOpen(false);
  }

  async function saveClientNotes(client, notes) {
    const saved = await sendJson(`/api/clients/${client.id}`, 'PUT', { notes }, 'Saving the notes');
    if (!saved) return false;
    setClients((prev) => prev.map((c) => (c.id === saved.id ? saved : c)));
    return true;
  }

  async function deleteClient(id) {
    if (!confirm('Remove this client?')) return;
    if (!(await sendJson(`/api/clients/${id}`, 'DELETE', undefined, 'Removing the client'))) return;
    setClients((prev) => prev.filter((c) => c.id !== id));
  }

  async function deleteMessage(id) {
    if (!confirm('Delete this message?')) return;
    if (!(await sendJson(`/api/messages/${id}`, 'DELETE', undefined, 'Deleting the message'))) return;
    setMessages((prev) => prev.filter((m) => m.id !== id));
  }

  async function saveSettings(e) {
    e.preventDefault();
    const updated = await sendJson('/api/settings', 'PUT', settingsForm, 'Saving the site content');
    if (!updated) return;
    setSettingsForm(mergeSettings(updated));
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 3500);
  }

  // ---- invoices ----
  function openInvoiceModal(invoice, presetClient = null) {
    if (invoice) {
      setEditingInvoiceId(invoice.id);
      setInvoiceForm({
        clientId: invoice.clientId || '',
        clientName: invoice.clientName || '',
        projectName: invoice.projectName || '',
        currency: invoice.currency || 'LE',
        discount: invoice.discount || '',
        sections: invoice.sections?.length ? invoice.sections : [{ title: '', price: '', items: [''] }],
        status: invoice.status || 'draft',
        issueDate: invoice.issueDate || '',
        dueDate: invoice.dueDate || '',
      });
    } else {
      setEditingInvoiceId(null);
      setInvoiceForm(presetClient ? { ...EMPTY_INVOICE, clientId: presetClient.id, clientName: presetClient.name } : EMPTY_INVOICE);
    }
    setInvoiceModalOpen(true);
  }
  function updateInvoiceSection(idx, field, value) {
    setInvoiceForm((f) => ({ ...f, sections: f.sections.map((s, i) => (i === idx ? { ...s, [field]: value } : s)) }));
  }
  function updateInvoiceSectionItems(idx, text) {
    setInvoiceForm((f) => ({ ...f, sections: f.sections.map((s, i) => (i === idx ? { ...s, items: text.split('\n') } : s)) }));
  }
  function addInvoiceSection() {
    setInvoiceForm((f) => ({ ...f, sections: [...f.sections, { title: '', price: '', items: [''] }] }));
  }
  function removeInvoiceSection(idx) {
    setInvoiceForm((f) => ({ ...f, sections: f.sections.filter((_, i) => i !== idx) }));
  }
  async function saveInvoice(e) {
    e.preventDefault();
    if (!invoiceForm.projectName.trim()) return;
    const payload = { ...invoiceForm, sections: invoiceForm.sections.map((s) => ({ ...s, items: s.items.filter((i) => i.trim()) })) };
    if (editingInvoiceId) {
      const updated = await sendJson(`/api/invoices/${editingInvoiceId}`, 'PUT', payload, 'Saving the invoice');
      if (!updated) return;
      setInvoices((prev) => prev.map((i) => (i.id === editingInvoiceId ? updated : i)));
    } else {
      const created = await sendJson('/api/invoices', 'POST', payload, 'Saving the invoice');
      if (!created) return;
      setInvoices((prev) => [created, ...prev]);
    }
    setInvoiceModalOpen(false);
  }
  async function deleteInvoice(id) {
    if (!confirm('Delete this invoice? This cannot be undone.')) return;
    if (!(await sendJson(`/api/invoices/${id}`, 'DELETE', undefined, 'Deleting the invoice'))) return;
    setInvoices((prev) => prev.filter((i) => i.id !== id));
  }
  async function downloadInvoice(invoice) {
    setDownloadingInvoiceId(invoice.id);
    try {
      const { downloadInvoicePdf } = await import('@/lib/pdfTemplates');
      await downloadInvoicePdf(invoice);
    } catch (err) {
      reportDownloadError(err);
    } finally {
      setDownloadingInvoiceId(null);
    }
  }
  async function markInvoicePaid(invoice) {
    // paidDate is set server-side — take the response as source of truth.
    const updated = await sendJson(`/api/invoices/${invoice.id}`, 'PUT', { status: 'paid' }, 'Marking the invoice paid');
    if (!updated) return;
    setInvoices((prev) => prev.map((i) => (i.id === invoice.id ? updated : i)));
  }
  // Clone an invoice as a fresh draft for a new billing month, then open it so
  // the owner can adjust the period label / dates before sending.
  async function newMonthInvoice(invoice) {
    const today = new Date().toISOString().slice(0, 10);
    const payload = {
      clientId: invoice.clientId || '',
      clientName: invoice.clientName || '',
      projectName: invoice.projectName || '',
      currency: invoice.currency || 'LE',
      discount: invoice.discount || '',
      sections: invoice.sections || [],
      status: 'draft',
      issueDate: today,
      dueDate: '',
    };
    const created = await sendJson('/api/invoices', 'POST', payload, 'Creating the new month’s invoice');
    if (!created) return;
    setInvoices((prev) => [created, ...prev]);
    openInvoiceModal(created);
  }

  // ---- plans ----
  function openPlanModal(plan) {
    if (plan) {
      setEditingPlanId(plan.id);
      setPlanForm({
        name: plan.name || '',
        description: plan.description || '',
        price: plan.price || '',
        currency: plan.currency || 'LE',
        cycle: plan.cycle || '',
        items: plan.items?.length ? plan.items : [''],
      });
    } else {
      setEditingPlanId(null);
      setPlanForm(EMPTY_PLAN);
    }
    setPlanModalOpen(true);
  }
  function updatePlanItems(text) {
    setPlanForm((f) => ({ ...f, items: text.split('\n') }));
  }
  async function savePlan(e) {
    e.preventDefault();
    if (!planForm.name.trim()) return;
    const payload = { ...planForm, items: planForm.items.filter((i) => i.trim()) };
    if (editingPlanId) {
      const updated = await sendJson(`/api/plans/${editingPlanId}`, 'PUT', payload, 'Saving the plan');
      if (!updated) return;
      setPlans((prev) => prev.map((p) => (p.id === editingPlanId ? updated : p)));
    } else {
      const created = await sendJson('/api/plans', 'POST', payload, 'Saving the plan');
      if (!created) return;
      setPlans((prev) => [created, ...prev]);
    }
    setPlanModalOpen(false);
  }
  async function deletePlan(id) {
    if (!confirm('Delete this plan? This cannot be undone.')) return;
    if (!(await sendJson(`/api/plans/${id}`, 'DELETE', undefined, 'Deleting the plan'))) return;
    setPlans((prev) => prev.filter((p) => p.id !== id));
  }
  async function duplicatePlan(plan) {
    const { id: _drop, updated: _u, ...rest } = plan;
    const payload = { ...rest, name: `${plan.name} (copy)` };
    const created = await sendJson('/api/plans', 'POST', payload, 'Duplicating the plan');
    if (!created) return;
    setPlans((prev) => [created, ...prev]);
  }
  async function downloadPlan(plan) {
    setDownloadingPlanId(plan.id);
    try {
      const { downloadPlanPdf } = await import('@/lib/pdfTemplates');
      await downloadPlanPdf(plan);
    } catch (err) {
      reportDownloadError(err);
    } finally {
      setDownloadingPlanId(null);
    }
  }
  function openProposalModal(plan) {
    setProposalPlan(plan);
    setProposalClientName('');
    setProposalModalOpen(true);
  }
  async function downloadProposal(e) {
    e.preventDefault();
    setDownloadingProposal(true);
    try {
      const { downloadProposalPdf } = await import('@/lib/pdfTemplates');
      await downloadProposalPdf(proposalPlan, proposalClientName);
      setProposalModalOpen(false);
    } catch (err) {
      reportDownloadError(err);
    } finally {
      setDownloadingProposal(false);
    }
  }
  // "Add example plans" button in the empty state — POSTs each example plan
  // one after another so they appear as regular editable/deletable plans.
  async function addExamplePlans() {
    setSeedingPlans(true);
    try {
      const created = [];
      for (const ex of EXAMPLE_PLANS) {
        const res = await fetch('/api/plans', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(ex),
        });
        if (res.ok) created.push(await res.json());
      }
      // POST unshifts each one, so newest-first order flips the array — reverse to
      // match the intended order (Social Media first).
      setPlans((prev) => [...created.reverse(), ...prev]);
    } finally {
      setSeedingPlans(false);
    }
  }

  // ---- contracts ----
  function openContractModal(contract, presetClient = null) {
    if (contract) {
      setEditingContractId(contract.id);
      setContractForm({
        title: contract.title || '',
        partyType: contract.partyType || 'client',
        clientId: contract.clientId || '',
        partyName: contract.partyName || '',
        role: contract.role || '',
        startDate: contract.startDate || '',
        endDate: contract.endDate || '',
        currency: contract.currency || 'LE',
        items: contract.items?.length ? contract.items : [{ label: '', quantity: '', amount: '' }],
        terms: contract.terms || '',
        notes: contract.notes || '',
      });
    } else {
      setEditingContractId(null);
      // new contracts default to whichever side (client/team) is being viewed
      setContractForm(presetClient
        ? { ...EMPTY_CONTRACT, partyType: 'client', clientId: presetClient.id, partyName: presetClient.name }
        : { ...EMPTY_CONTRACT, partyType: contractView === 'team' ? 'employee' : 'client' });
    }
    setContractModalOpen(true);
  }
  function updateContractItem(idx, field, value) {
    setContractForm((f) => ({ ...f, items: f.items.map((it, i) => (i === idx ? { ...it, [field]: value } : it)) }));
  }
  function addContractItem() {
    setContractForm((f) => ({ ...f, items: [...f.items, { label: '', quantity: '', amount: '' }] }));
  }
  function removeContractItem(idx) {
    setContractForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));
  }
  async function saveContract(e) {
    e.preventDefault();
    if (!contractForm.title.trim()) return;
    const payload = { ...contractForm, items: contractForm.items.filter((it) => it.label.trim() || it.quantity.trim() || it.amount.trim()) };
    if (editingContractId) {
      const updated = await sendJson(`/api/contracts/${editingContractId}`, 'PUT', payload, 'Saving the contract');
      if (!updated) return;
      setContracts((prev) => prev.map((c) => (c.id === editingContractId ? updated : c)));
    } else {
      const created = await sendJson('/api/contracts', 'POST', payload, 'Saving the contract');
      if (!created) return;
      setContracts((prev) => [created, ...prev]);
    }
    // follow the contract to its own side, so it's never saved "into" the
    // list the user isn't currently looking at
    setContractView(payload.partyType === 'employee' ? 'team' : 'client');
    setContractModalOpen(false);
  }
  async function deleteContract(id) {
    if (!confirm('Delete this contract? This cannot be undone.')) return;
    if (!(await sendJson(`/api/contracts/${id}`, 'DELETE', undefined, 'Deleting the contract'))) return;
    setContracts((prev) => prev.filter((c) => c.id !== id));
  }
  async function duplicateContract(contract) {
    const { id: _drop, updated: _u, ...rest } = contract;
    const payload = { ...rest, title: `${contract.title} (copy)` };
    const created = await sendJson('/api/contracts', 'POST', payload, 'Duplicating the contract');
    if (!created) return;
    setContracts((prev) => [created, ...prev]);
  }
  async function downloadContract(contract) {
    setDownloadingContractId(contract.id);
    try {
      const { downloadContractPdf } = await import('@/lib/pdfTemplates');
      await downloadContractPdf(contract);
    } catch (err) {
      reportDownloadError(err);
    } finally {
      setDownloadingContractId(null);
    }
  }

  if (authStatus === 'checking') return null;

  if (authStatus === 'needsSetup') {
    return (
      <div id="loginGate" dir="ltr">
        <div className="login-faces" aria-hidden="true"><img src="/blocks/block-05.svg" alt="" /><img src="/blocks/block-02.svg" alt="" /><img src="/blocks/block-09.svg" alt="" /></div>
        <div className="login-box">
          <div className="login-brand"><img className="logo-d" src="/brand/keda-logo-white.png" alt="KEDA Agency" /><img className="logo-l" src="/brand/keda-logo-black.png" alt="KEDA Agency" /><span>Admin</span></div>
          <h1 className="logo d">Set up your admin account</h1>
          <div className="sub">You&apos;re the first person here — choose the username and password you&apos;ll sign in with. You can add more people (with their own permissions) once you&apos;re in.</div>
          <form onSubmit={doSetup}>
            <Field label="Username">
              <input value={authUsername} onChange={(e) => setAuthUsername(e.target.value)} placeholder="e.g. keda" autoComplete="username" />
            </Field>
            <Field label="Password" hint="at least 8 characters">
              <input type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
            </Field>
            <Field label="Confirm password">
              <input type="password" value={authPasswordConfirm} onChange={(e) => setAuthPasswordConfirm(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
            </Field>
            <button className="login-btn" type="submit" disabled={authBusy}>{authBusy ? 'Creating…' : 'Create account'}</button>
          </form>
          <div className={`error ${authError ? 'show' : ''}`}>{authError}</div>
        </div>
      </div>
    );
  }

  if (authStatus === 'loggedOut') {
    return (
      <div id="loginGate" dir="ltr">
        <div className="login-faces" aria-hidden="true"><img src="/blocks/block-05.svg" alt="" /><img src="/blocks/block-02.svg" alt="" /><img src="/blocks/block-09.svg" alt="" /></div>
        <div className="login-box">
          <div className="login-brand"><img className="logo-d" src="/brand/keda-logo-white.png" alt="KEDA Agency" /><img className="logo-l" src="/brand/keda-logo-black.png" alt="KEDA Agency" /><span>Admin</span></div>
          <h1 className="logo d">Sign in</h1>
          <div className="sub">Sign in to manage your site content.</div>
          <form onSubmit={doLogin}>
            <Field label="Username">
              <input value={authUsername} onChange={(e) => setAuthUsername(e.target.value)} placeholder="Username" autoComplete="username" />
            </Field>
            <Field label="Password">
              <input type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
            </Field>
            <button className="login-btn" type="submit" disabled={authBusy}>{authBusy ? 'Signing in…' : 'Sign in'}</button>
          </form>
          <div className={`error ${authError ? 'show' : ''}`}>{authError}</div>
        </div>
      </div>
    );
  }

  const liveCount = projects.filter((p) => p.status === 'live').length;
  const isAr = editLang === 'ar';
  const isOwner = currentUser?.role === 'owner';

  // Filter every tab (except 'overview', always shown) down to what this user
  // is actually allowed to see, then drop any group left with no tabs at all.
  const visibleGroups = TAB_GROUPS
    .map((group) => ({
      ...group,
      tabs: group.tabs.filter((key) => key === 'overview' || permissions[TAB_PERMISSION_KEY[key] || key]),
    }))
    .filter((group) => group.tabs.length > 0);
  const configureExtras = ['account', ...(isOwner ? ['users'] : [])];

  // Each section's main action, as the acid button in the top bar. Saves on
  // Site Content and My account submit those tabs' own forms.
  const openFolderClient = clients.find((c) => c.id === projectFolder) || null;
  const PRIMARY = {
    overview: permissions.projects ? { label: '+ New project', onClick: () => openProjectModal(null) } : null,
    projects: { label: '+ New project', onClick: () => openProjectModal(null, openFolderClient) },
    clients: { label: '+ New client', onClick: () => openClientModal(null) },
    crm: { label: '+ New lead', onClick: () => setNewLeadSignal((n) => n + 1) },
    invoices: { label: '+ New invoice', onClick: () => openInvoiceModal(null) },
    plans: { label: '+ New plan', onClick: () => openPlanModal(null) },
    contracts: { label: `+ New ${contractView === 'team' ? 'team' : 'client'} contract`, onClick: () => openContractModal(null) },
    settings: { label: 'Save changes', form: 'settings-form' },
    pricing: { label: 'Save prices', form: 'pricing-form' },
    websites: { label: 'Save websites', form: 'websites-form' },
    users: isOwner ? { label: '+ Add user', onClick: () => openUserModal(null) } : null,
    account: { label: 'Save changes', form: 'account-form' },
  };
  const primary = PRIMARY[tab] || null;

  return (
    <div id="dashboard" dir="ltr">
      <div className="shell">
        <aside className="sidebar">
          <div className="side-in">
            <a className="side-brand" href="/" target="_blank" rel="noopener" title="View site">
              <img className="logo-d" src="/brand/keda-logo-white.png" alt="KEDA Agency" />
              <img className="logo-l" src="/brand/keda-logo-black.png" alt="KEDA Agency" />
              <span>Admin</span>
            </a>
            <nav className="side-links">
              {visibleGroups.map((group) => (
                <div className="side-group" key={group.label}>
                  <div className="side-group-label">{group.label}</div>
                  {group.tabs.map((key) => (EXTERNAL_TABS[key] ? (
                    // the content plan and the prompt lab are pages of their own, in a new browser tab
                    <a key={key} className="side-link" href={EXTERNAL_TABS[key]} target="_blank" rel="noopener" style={{ '--c': TAB_COLORS[key] }}>
                      <span className="side-icon">{TAB_ICONS[key]}</span>
                      {TAB_TITLES[key]}
                      <span className="side-external" aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <button type="button" key={key} className={`side-link${tab === key ? ' active' : ''}`} style={{ '--c': TAB_COLORS[key] }} aria-current={tab === key ? 'page' : undefined} onClick={() => { goTab(key); setClientDetailId(null); openProjectFolder(null); }}>
                      <span className="side-icon">{TAB_ICONS[key]}</span>
                      {TAB_TITLES[key]}
                      {key === 'messages' && messages.length > 0 && <span className="side-badge">{messages.length}</span>}
                    </button>
                  )))}
                </div>
              ))}
              <div className="side-group">
                <div className="side-group-label">Account</div>
                {configureExtras.map((key) => (
                  <button type="button" key={key} className={`side-link${tab === key ? ' active' : ''}`} style={{ '--c': TAB_COLORS[key] }} aria-current={tab === key ? 'page' : undefined} onClick={() => goTab(key)}>
                    <span className="side-icon">{TAB_ICONS[key]}</span>
                    {TAB_TITLES[key]}
                  </button>
                ))}
              </div>
            </nav>
            <div className="side-me">
              <div className="side-account">
                <img src="/blocks/block-02.svg" alt="" />
                <div>
                  <div className="side-account-name">{currentUser?.username}</div>
                  <div className="side-account-role">{isOwner ? 'Owner' : 'Member'}</div>
                </div>
              </div>
              <button type="button" className="logout" onClick={doLogout}>↩ Log out</button>
            </div>
          </div>
        </aside>

        <main className="main">
          <div className="topbar">
            <div className="topbar-title">
              <h1 className="d">{TAB_TITLES[tab]}</h1>
              <div className="topbar-sub">{TAB_SUB[tab]}</div>
            </div>
            <div className="topbar-r">
              {SEARCHABLE.includes(tab) ? (
                <label className="search">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="m16 16 4 4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
                  <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${TAB_TITLES[tab].toLowerCase()}…`} aria-label={`Search ${TAB_TITLES[tab]}`} />
                </label>
              ) : null}
              <ThemeToggle className="circ theme" />
              <a className="view-site" href="/" target="_blank" rel="noreferrer">View site ↗</a>
              {primary ? (
                <button type={primary.form ? 'submit' : 'button'} form={primary.form} className="top-primary" onClick={primary.onClick}>
                  {primary.label}
                </button>
              ) : null}
            </div>
          </div>

          {tab === 'overview' && (() => {
            // Money cards need the invoices permission; a member who can't see
            // billing gets the site's own numbers in their place.
            const overdueList = invoices.filter((i) => invoiceStatus(i) === 'overdue');
            const curCount = {};
            invoices.forEach((i) => { const c = i.currency || 'LE'; curCount[c] = (curCount[c] || 0) + 1; });
            // dominant currency across invoices, so mixed-currency setups
            // still show a sensible suffix (fallback LE)
            const cur = Object.keys(curCount).sort((a, b) => curCount[b] - curCount[a])[0] || 'LE';
            const revenue = invoices.filter((i) => i.status === 'paid' && isCurrentMonth(i.paidDate)).reduce((s, i) => s + invoiceTotals(i).total, 0);
            const outstanding = invoices.filter((i) => i.status === 'sent').reduce((s, i) => s + invoiceTotals(i).total, 0);
            const overdue = overdueList.reduce((s, i) => s + invoiceTotals(i).total, 0);
            const activeContracts = contracts.filter(isContractActive).length;
            const money = (v) => <>{formatAmount(v)}<small>{cur}</small></>;
            const cards = permissions.invoices
              ? [
                  { label: 'This month’s revenue', value: money(revenue), delta: 'Paid this month' },
                  { label: 'Outstanding', value: money(outstanding), delta: 'Sent, awaiting payment' },
                  { label: 'Overdue', value: money(overdue), delta: overdueList.length ? `${overdueList.length} invoice${overdueList.length === 1 ? '' : 's'} past due` : 'Nothing overdue' },
                  permissions.contracts
                    ? { label: 'Active client contracts', value: activeContracts, delta: 'Currently in effect' }
                    : { label: 'Clients listed', value: clients.length, delta: clients.length ? 'Showing on homepage' : 'Add your first client' },
                ]
              : [
                  { label: 'Projects published', value: liveCount, delta: liveCount ? `${projects.length} total (incl. drafts)` : 'Add your first case study' },
                  { label: 'Clients listed', value: clients.length, delta: clients.length ? 'Showing on homepage' : 'Add your first client' },
                  { label: 'New messages', value: messages.length, delta: messages.length ? 'From your contact form' : 'Nothing yet' },
                  { label: 'Site status', value: liveCount > 0 ? 'Live' : 'Draft', delta: liveCount > 0 ? 'Showing on homepage' : 'Not live' },
                ];
            const CARD_LOOKS = [
              { c: 'var(--violet)', fg: 'var(--paper)', face: '08', r: '14deg' },
              { c: 'var(--aqua)', fg: 'var(--ink)', face: '02', r: '-12deg' },
              { c: 'var(--magenta)', fg: 'var(--ink)', face: '07', r: '14deg' },
              { c: 'var(--acid)', fg: 'var(--ink)', face: '05', r: '-10deg' },
            ];
            // the posts planned from today on, soonest first
            const today = new Date();
            const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
            const weekEnd = new Date(today.getTime() + 7 * 864e5);
            const upcoming = posts.filter((p) => p.date && p.date >= todayKey && p.status !== 'published').sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
            const thisWeek = upcoming.filter((p) => new Date(`${p.date}T00:00`) < weekEnd).length;
            const summary = [
              permissions.messages ? `${messages.length} message${messages.length === 1 ? '' : 's'} in the inbox` : null,
              permissions.invoices ? (overdueList.length ? `${overdueList.length} overdue invoice${overdueList.length === 1 ? '' : 's'}` : 'nothing overdue') : null,
              permissions.content ? `${thisWeek} post${thisWeek === 1 ? '' : 's'} planned this week` : null,
              permissions.projects ? `${liveCount} live project${liveCount === 1 ? '' : 's'} on the site` : null,
            ].filter(Boolean);
            return (
              <section className="tab-panel active">
                <div className="hello">
                  <div>
                    <h2 className="d">Welcome back, {currentUser?.username}.</h2>
                    {summary.length ? <p>{summary.join(', ').replace(/^./, (m) => m.toUpperCase())}.</p> : null}
                    <div className="acts">
                      {permissions.projects ? <button type="button" className="btn b-fg" onClick={() => openProjectModal(null)}>+ New project</button> : null}
                      {permissions.invoices ? <button type="button" className="btn b-line" onClick={() => { goTab('invoices'); openInvoiceModal(null); }}>New invoice</button> : null}
                      {permissions.content ? <a className="btn b-line" href="/admin/content" target="_blank" rel="noopener">Content plan ↗</a> : null}
                    </div>
                  </div>
                  <div className="hello-faces" aria-hidden="true">
                    <img src="/blocks/block-05.svg" alt="" style={{ left: 0, top: 40, rotate: '-12deg' }} />
                    <img src="/blocks/block-02.svg" alt="" style={{ left: 84, top: 0, rotate: '10deg', animationDelay: '-2s' }} />
                    <img src="/blocks/block-03.svg" alt="" style={{ left: 166, top: 52, rotate: '-6deg', animationDelay: '-4s' }} />
                  </div>
                </div>

                <div className="stat-grid">
                  {cards.map((c, i) => {
                    const look = CARD_LOOKS[i % CARD_LOOKS.length];
                    return (
                      <div className="stat-card" key={c.label} style={{ '--c': look.c, '--sc': look.fg }}>
                        <img src={`/blocks/block-${look.face}.svg`} alt="" style={{ '--r': look.r }} />
                        <div className="label">{c.label}</div>
                        <div className="value">{c.value}</div>
                        <div className="delta">{c.delta}</div>
                      </div>
                    );
                  })}
                </div>

                {/* The money row above is all an owner saw of the website itself —
                    how much is live, what's still a draft, who's listed. Each card
                    opens the section it counts. Only shown alongside the money
                    row: without billing access the cards above already are these. */}
                {permissions.invoices ? (
                  <div className="stat-grid stat-grid-site">
                    {[
                      { label: 'Live projects', value: liveCount, delta: 'On the homepage & portfolio', to: 'projects', perm: 'projects', c: 'var(--acid)' },
                      { label: 'Drafts', value: projects.length - liveCount, delta: 'Hidden until set live', to: 'projects', perm: 'projects', c: 'var(--faint)' },
                      { label: 'Clients', value: clients.length, delta: 'In the clients bar', to: 'clients', perm: 'clients', c: 'var(--aqua)' },
                      { label: 'Messages', value: messages.length, delta: 'From the contact form', to: 'messages', perm: 'messages', c: 'var(--magenta)' },
                    ]
                      .filter((c) => permissions[c.perm])
                      .map((c) => (
                        <button type="button" className="stat-card stat-card-link" key={c.label} onClick={() => goTab(c.to)}>
                          <div className="label"><i className="dot" style={{ '--c': c.c }} />{c.label}</div>
                          <div className="value">{c.value}</div>
                          <div className="delta">{c.delta} →</div>
                        </button>
                      ))}
                  </div>
                ) : null}

                <div className={`ov-grid${permissions.content ? '' : ' one'}`}>
                  <div className="panel">
                    <div className="panel-head">
                      <h3>Recent messages</h3>
                      {permissions.messages && messages.length > 0 ? (
                        <button type="button" className="panel-head-link" onClick={() => goTab('messages')}>View all →</button>
                      ) : null}
                    </div>
                    {messages.length === 0 ? (
                      <div className="empty">Nothing yet.</div>
                    ) : (
                      messages.slice(0, 3).map((m, i) => (
                        <div className="row" key={m.id}>
                          <span className="av" style={{ '--c': ['var(--magenta)', 'var(--aqua)', 'var(--acid)'][i % 3] }}>{(m.name || '?').trim().charAt(0).toUpperCase()}</span>
                          <span className="t"><b>{m.name}</b><span>{m.message}</span></span>
                          <time>{fmtDate(m.received)}</time>
                        </div>
                      ))
                    )}
                  </div>
                  {permissions.content ? (
                    <div className="panel">
                      <div className="panel-head">
                        <h3>Coming up</h3>
                        <a className="panel-head-link" href="/admin/content" target="_blank" rel="noopener">Open plan ↗</a>
                      </div>
                      {upcoming.length === 0 ? (
                        <div className="empty">No posts planned from today on.</div>
                      ) : (
                        upcoming.slice(0, 4).map((p) => {
                          const d = new Date(`${p.date}T00:00`);
                          return (
                            <div className="row" key={p.id}>
                              <span className="av av-date"><b>{d.getDate()}</b><small>{d.toLocaleDateString('en-US', { weekday: 'short' })}</small></span>
                              <span className="t"><b>{p.headline || 'Untitled post'}</b><span>{p.clientName || '—'}</span></span>
                              <span className={`brief-status-pill is-${p.status}`}>{statusOf(p.status).label}</span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  ) : null}
                </div>
              </section>
            );
          })()}

          {tab === 'projects' && (() => {
            // One folder per client, in the Clients tab's order, then
            // "No client" for work that has none. The site groups work the
            // same way, so a folder here is a strip on the portfolio page.
            const folders = [
              ...clients.map((c) => ({ key: c.id, name: c.name, logo: c.logo, client: c })),
              { key: 'unassigned', name: 'No client', logo: '', client: null },
            ]
              .map((f) => ({ ...f, items: projects.filter((p) => projectFolderKey(p) === f.key) }))
              .filter((f) => f.key !== 'unassigned' || f.items.length > 0);
            const open = folders.find((f) => f.key === projectFolder);

            if (!open) {
              return (
                <section className="tab-panel active">
                  <div className="panel">
                    <div className="panel-head">
                      <h3>Clients</h3>
                      <div className="panel-head-actions">
                        {permissions.clients ? (
                          <button type="button" className="panel-head-link" onClick={() => openClientModal(null)}>+ New client</button>
                        ) : null}
                        <button type="button" className="add-btn" onClick={() => openProjectModal(null)}>+ Add Project</button>
                      </div>
                    </div>
                    <p className="field-hint" style={{ marginBottom: 16 }}>Open a client to add its work — upload many photos at once, and each one becomes a project.</p>
                    {folders.length === 0 ? (
                      <div className="empty">No clients yet — add one in Clients, then open it here to upload its work.</div>
                    ) : (
                      <div className="folder-grid">
                        {folders.filter((f) => matches(query, f.name, ...f.items.map((p) => p.title))).map((f, fi) => {
                          // a collage of the folder's first pictures (the client's
                          // card cover leads when one is set and nothing's uploaded)
                          const covers = [...new Set([...f.items.filter((p) => p.image).map((p) => p.image), f.client?.cardImage || ''].filter(Boolean))].slice(0, 3);
                          const drafts = f.items.filter((p) => p.status !== 'live').length;
                          return (
                            <button type="button" className="folder-card" key={f.key} onClick={() => openProjectFolder(f.key)}>
                              <div className={`folder-cover n${covers.length}`}>
                                {covers.length ? covers.map((src) => <img key={src} src={src} alt="" />) : <span className="folder-cover-empty">{f.items.length ? '▶' : '+'}</span>}
                              </div>
                              <div className="folder-meta">
                                <img className="folder-face" src={`/blocks/block-${BLOCK_FACES[fi % BLOCK_FACES.length]}.svg`} alt="" />
                                <div>
                                  <div className="folder-name">{f.name}</div>
                                  <div className="folder-count">
                                    {f.items.length} project{f.items.length === 1 ? '' : 's'}
                                    {drafts ? ` · ${drafts} draft${drafts === 1 ? '' : 's'}` : ''}
                                  </div>
                                </div>
                                <span className="folder-open">Open</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </section>
              );
            }

            return (
              <section className="tab-panel active">
                <button type="button" className="folder-back" onClick={() => openProjectFolder(null)}>← All clients</button>
                <div className="panel">
                  <div className="panel-head">
                    <div className="folder-title">
                      {open.logo ? <img className="folder-logo" src={open.logo} alt="" /> : null}
                      <h3>{open.name}</h3>
                    </div>
                    <div className="panel-head-actions">
                      <button type="button" className="panel-head-link" onClick={() => openProjectModal(null, open.client)}>+ Add project</button>
                    </div>
                  </div>
                  {/* the fast way in: pick every photo for this client at once */}
                  <div className="bulk-bar">
                    <label className="bulk-bar-label">
                      Category for new photos
                      <select value={bulkCategory} onChange={(e) => setBulkCategory(e.target.value)}>
                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </label>
                    <BulkPhotoUpload onUploaded={createPhotoProject} label={`Upload photos to ${open.name}`} />
                  </div>
                  {selectedProjectIds.length > 0 ? (
                    <div className="selection-bar">
                      <span>{selectedProjectIds.length} selected</span>
                      <button type="button" className="panel-head-link" onClick={() => setSelectedProjectIds([])}>Clear</button>
                      <button type="button" className="danger-btn" onClick={deleteSelectedProjects}>Delete selected</button>
                    </div>
                  ) : null}
                  <p className="field-hint" style={{ margin: '14px 0' }}>Photos uploaded here go live with no name on them; add a title from Edit if you want one shown. The ↑ / ↓ arrows set the order on the portfolio page.</p>
                  <table>
                    <thead>
                      <tr>
                        <th className="check-cell">
                          <input
                            type="checkbox"
                            aria-label="Select all"
                            checked={open.items.length > 0 && open.items.every((p) => selectedProjectIds.includes(p.id))}
                            onChange={(e) => setSelectedProjectIds(e.target.checked ? open.items.map((p) => p.id) : [])}
                          />
                        </th>
                        <th>Order</th><th>Project</th><th>Category</th><th>Status</th><th>Updated</th><th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {open.items.length === 0 ? (
                        <tr><td colSpan={7}><div className="empty">Nothing here yet — upload this client&apos;s photos above.</div></td></tr>
                      ) : (
                        open.items.filter((p) => matches(query, p.title, p.category, p.status)).map((p) => {
                          const idx = open.items.indexOf(p);
                          return (
                          <tr key={p.id} className={selectedProjectIds.includes(p.id) ? 'is-selected' : ''}>
                            <td className="check-cell">
                              <input
                                type="checkbox"
                                aria-label={`Select ${p.title || 'photo'}`}
                                checked={selectedProjectIds.includes(p.id)}
                                onChange={() => toggleProjectSelected(p.id)}
                              />
                            </td>
                            <td>
                              <div className="order-controls">
                                <button type="button" className="order-btn" onClick={() => moveProjectInFolder(p.id, -1)} disabled={idx === 0} aria-label="Move up">↑</button>
                                <button type="button" className="order-btn" onClick={() => moveProjectInFolder(p.id, 1)} disabled={idx === open.items.length - 1} aria-label="Move down">↓</button>
                              </div>
                            </td>
                            <td>
                              <div className="project-cell">
                                {p.image ? (
                                  <img className="project-thumb" src={p.image} alt="" />
                                ) : (
                                  <span className="project-thumb project-thumb-empty" aria-hidden="true">{p.video ? '▶' : '—'}</span>
                                )}
                                {p.title ? <span>{p.title}</span> : <span className="muted-cell">Untitled — photo only</span>}
                              </div>
                            </td>
                            <td>{p.category}</td>
                            <td><span className={`status ${p.status}`}>{p.status === 'live' ? 'Live' : 'Draft'}</span></td>
                            <td className="nowrap">{fmtDate(p.updated)}</td>
                            <td>
                              <div className="row-actions">
                                <button type="button" onClick={() => openProjectModal(p)}>Edit</button>
                                <button type="button" className="danger" onClick={() => deleteProject(p.id)}>Delete</button>
                              </div>
                            </td>
                          </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })()}

          {tab === 'clients' && (() => {
            const detailClient = clientDetailId ? clients.find((c) => c.id === clientDetailId) : null;
            if (detailClient) {
              return (
                <ClientProfile
                  key={detailClient.id}
                  client={detailClient}
                  projects={projects}
                  invoices={invoices}
                  contracts={contracts}
                  posts={posts}
                  permissions={permissions}
                  onBack={() => setClientDetailId(null)}
                  onEditClient={() => openClientModal(detailClient)}
                  onEditProject={(p) => openProjectModal(p)}
                  onNewProject={() => openProjectModal(null, detailClient)}
                  onEditInvoice={(i) => openInvoiceModal(i)}
                  onNewInvoice={() => openInvoiceModal(null, detailClient)}
                  onEditContract={(c) => openContractModal(c)}
                  onNewContract={() => openContractModal(null, detailClient)}
                  onSaveNotes={(notes) => saveClientNotes(detailClient, notes)}
                  onOpenCrm={() => { goTab('crm'); setClientDetailId(null); }}
                />
              );
            }
            return (
              <section className="tab-panel active">
                <div className="panel">
                  <div className="panel-head">
                    <h3>Clients</h3>
                    <span className="panel-tag">{clients.length} on the site</span>
                  </div>
                  <table>
                    <thead><tr><th>Logo</th><th>Name</th><th>Projects</th><th>Added</th><th></th></tr></thead>
                    <tbody>
                      {clients.length === 0 ? (
                        <tr><td colSpan={5}><div className="empty">No clients added yet.</div></td></tr>
                      ) : (
                        clients.filter((c) => matches(query, c.name)).map((c) => (
                          <tr key={c.id}>
                            <td>{c.logo ? <img src={c.logo} alt={c.name} className="client-logo-thumb" /> : <span className="no-logo">—</span>}</td>
                            <td>{c.name}</td>
                            <td className="muted-cell">{projects.filter((p) => p.clientId === c.id).length || '—'}</td>
                            <td className="nowrap">{fmtDate(c.added)}</td>
                            <td>
                              <div className="row-actions">
                                <button type="button" onClick={() => setClientDetailId(c.id)}>View</button>
                                <button type="button" onClick={() => openClientModal(c)}>Edit</button>
                                <button type="button" className="danger" onClick={() => deleteClient(c.id)}>Delete</button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })()}

          {tab === 'messages' && (
            <section className="tab-panel active">
              <div className="panel">
                <div className="panel-head"><h3>Contact Messages</h3></div>
                <table>
                  <thead><tr><th>From</th><th>Message</th><th>Prefers</th><th>Received</th><th></th></tr></thead>
                  <tbody>
                    {messages.length === 0 ? (
                      <tr><td colSpan={5}><div className="empty">Messages sent from the site&apos;s contact form will appear here.</div></td></tr>
                    ) : (
                      messages.filter((m) => matches(query, m.name, m.email, m.phone, m.message)).map((m) => (
                        <tr key={m.id}>
                          <td>{m.name}<br /><span style={{ color: 'var(--text-dim)', fontSize: 12 }}>{m.email}</span></td>
                          <td className="msg-cell">{m.message}</td>
                          <td>
                            {METHOD_LABELS[m.contactMethod] || 'WhatsApp'}
                            {m.phone && <><br /><span style={{ color: 'var(--text-dim)', fontSize: 12 }}>{m.phone}</span></>}
                          </td>
                          <td className="nowrap">{fmtDate(m.received)}</td>
                          <td>
                            <div className="row-actions">
                              {m.phone ? (
                                <a href={`https://wa.me/${whatsappNumber(m.phone)}`} target="_blank" rel="noreferrer">WhatsApp</a>
                              ) : null}
                              {m.email ? <a href={`mailto:${m.email}`}>Email</a> : null}
                              {m.phone ? <a href={`tel:${m.phone}`}>Call</a> : null}
                              <button type="button" className="danger" onClick={() => deleteMessage(m.id)}>Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === 'invoices' && (
            <section className="tab-panel active">
              <div className="panel">
                <div className="panel-head">
                  <div className="chips" role="group" aria-label="Show invoices">
                    {['all', 'draft', 'sent', 'paid', 'overdue'].map((k) => {
                      const n = k === 'all' ? invoices.length : invoices.filter((i) => invoiceStatus(i) === k).length;
                      return (
                        <button type="button" key={k} className={`chip${invoiceFilter === k ? ' on' : ''}`} aria-pressed={invoiceFilter === k} onClick={() => setInvoiceFilter(k)}>
                          {k === 'all' ? 'All' : INVOICE_STATUS_LABELS[k]} {n}
                        </button>
                      );
                    })}
                  </div>
                  {(() => {
                    const year = new Date().getFullYear();
                    const paidYear = invoices.filter((i) => i.status === 'paid' && new Date(i.paidDate).getFullYear() === year);
                    const cur = paidYear[0]?.currency || invoices[0]?.currency || 'LE';
                    return <span className="panel-tag-plain">Paid in {year}: <b>{formatAmount(paidYear.reduce((t, i) => t + invoiceTotals(i).total, 0))} {cur}</b></span>;
                  })()}
                </div>
                <table>
                  <thead><tr><th>Project</th><th>Client</th><th>Total</th><th>Status</th><th>Updated</th><th></th></tr></thead>
                  <tbody>
                    {invoices.length === 0 ? (
                      <tr><td colSpan={6}><div className="empty">No invoices yet — create one to send a client a branded PDF breakdown.</div></td></tr>
                    ) : (
                      invoices.filter((inv) => (invoiceFilter === 'all' || invoiceStatus(inv) === invoiceFilter) && matches(query, inv.projectName, inv.clientName, INVOICE_STATUS_LABELS[invoiceStatus(inv)])).map((inv) => {
                        const { total } = invoiceTotals(inv);
                        const st = invoiceStatus(inv);
                        return (
                          <tr key={inv.id}>
                            <td>{inv.projectName}</td>
                            <td>{inv.clientName || '—'}</td>
                            <td className="nowrap">{formatAmount(total)} {inv.currency}</td>
                            <td><span className={`inv-status ${st}`}>{INVOICE_STATUS_LABELS[st]}</span></td>
                            <td className="nowrap">{fmtDate(inv.updated)}</td>
                            <td>
                              <div className="row-actions">
                                {inv.status !== 'paid' && <button type="button" onClick={() => markInvoicePaid(inv)}>Mark paid</button>}
                                <button type="button" onClick={() => newMonthInvoice(inv)}>New month</button>
                                <button type="button" onClick={() => downloadInvoice(inv)}>{downloadingInvoiceId === inv.id ? 'Preparing…' : 'Download PDF'}</button>
                                <button type="button" onClick={() => openInvoiceModal(inv)}>Edit</button>
                                <button type="button" className="danger" onClick={() => deleteInvoice(inv.id)}>Delete</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === 'plans' && (
            <section className="tab-panel active">
              <div className="panel">
                <div className="panel-head">
                  <h3>Plans</h3>
                  <span className="panel-tag">{plans.length} saved</span>
                </div>
                {plans.length === 0 ? (
                  <div className="plans-empty">
                    <p className="plans-empty-title">You don&apos;t have any saved plans yet.</p>
                    <p className="plans-empty-sub">Start with a set of example plans (Social Media, Brand Identity, Logo Animation) — you can freely edit or delete any of them afterwards.</p>
                    <div className="plans-empty-actions">
                      <button type="button" className="add-btn" onClick={addExamplePlans} disabled={seedingPlans}>
                        {seedingPlans ? 'Adding…' : 'Add example plans'}
                      </button>
                      <button type="button" className="btn-secondary" onClick={() => openPlanModal(null)}>Or start blank</button>
                    </div>
                  </div>
                ) : (
                  <div className="plan-grid">
                    {plans.filter((p) => matches(query, p.name, p.description, ...(p.items || []))).map((p, i) => {
                      const look = [
                        { c: 'var(--acid)', face: '01' },
                        { c: 'var(--magenta)', face: '04' },
                        { c: 'var(--cobalt)', pc: 'var(--paper)', face: '05' },
                        { c: 'var(--aqua)', face: '09' },
                        { c: 'var(--tangerine)', face: '07' },
                        { c: 'var(--violet)', pc: 'var(--paper)', face: '03' },
                      ][i % 6];
                      return (
                        <div className="plan" key={p.id} style={{ '--c': look.c, '--pc': look.pc || 'var(--ink)' }}>
                          <div className="hd">
                            <img src={`/blocks/block-${look.face}.svg`} alt="" />
                            <b>{p.name}</b>
                            {p.description ? <span className="plan-desc">{p.description}</span> : null}
                            <div className="pr">
                              {/* a bare number typed as "4000" reads 4,000 like the PDF does */}
                              {p.price ? (/^\d+(\.\d+)?$/.test(String(p.price).trim()) ? formatAmount(Number(p.price)) : p.price) : '—'} <small>{p.price ? p.currency : ''}{p.cycle ? ` / ${p.cycle}` : ''}</small>
                            </div>
                          </div>
                          <ul>
                            {(p.items || []).filter((it) => it && it.trim()).slice(0, 6).map((it, k) => <li key={k}>{it}</li>)}
                            {(p.items || []).filter((it) => it && it.trim()).length > 6 ? <li className="more">+ {(p.items || []).filter((it) => it && it.trim()).length - 6} more</li> : null}
                          </ul>
                          <div className="plan-meta">Updated {fmtDate(p.updated)}</div>
                          <div className="row-actions plan-actions">
                            <button type="button" className="ra-primary" onClick={() => downloadPlan(p)}>{downloadingPlanId === p.id ? 'Preparing…' : 'Download PDF'}</button>
                            <button type="button" onClick={() => openProposalModal(p)}>Send as Proposal</button>
                            <button type="button" onClick={() => openPlanModal(p)}>Edit</button>
                            <button type="button" onClick={() => duplicatePlan(p)}>Duplicate</button>
                            <button type="button" className="danger" onClick={() => deletePlan(p.id)}>Delete</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          )}

          {tab === 'contracts' && (() => {
            const shown = contracts
              .filter((c) => (contractView === 'team' ? c.partyType === 'employee' : c.partyType !== 'employee'))
              .filter((c) => matches(query, c.title, c.partyName, c.role));
            const clientCount = contracts.filter((c) => c.partyType !== 'employee').length;
            const teamCount = contracts.filter((c) => c.partyType === 'employee').length;
            const isTeamView = contractView === 'team';
            return (
              <section className="tab-panel active">
                <div className="contract-view-bar">
                  <div className="lang-seg">
                    <button type="button" className={!isTeamView ? 'active' : ''} onClick={() => setContractView('client')}>
                      Clients{clientCount > 0 ? ` (${clientCount})` : ''}
                    </button>
                    <button type="button" className={isTeamView ? 'active' : ''} onClick={() => setContractView('team')}>
                      Team{teamCount > 0 ? ` (${teamCount})` : ''}
                    </button>
                  </div>
                </div>

                <div className="panel">
                  <div className="panel-head">
                    <h3>{isTeamView ? 'Team Agreements' : 'Client Agreements'}</h3>
                    <span className="panel-tag">{isTeamView ? 'People working with you' : 'Clients you work for'}</span>
                  </div>
                  {shown.length === 0 ? (
                    <div className="empty">
                      {isTeamView
                        ? 'No team agreements yet — add one for a designer, editor or anyone working with you.'
                        : 'No client agreements yet — add one for a client you’re doing work for.'}
                    </div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>Title</th>
                          <th>{isTeamView ? 'Team member' : 'Client'}</th>
                          <th>{isTeamView ? 'Compensation' : 'Value'}</th>
                          <th>Period</th>
                          <th>Updated</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {shown.map((c) => {
                          const total = contractTotal(c);
                          return (
                            <tr key={c.id}>
                              <td>{c.title}</td>
                              <td>
                                {c.partyName || '—'}
                                {c.role && <><br /><span style={{ color: 'var(--text-dim)', fontSize: 12 }}>{c.role}</span></>}
                              </td>
                              <td>{total > 0 ? `${formatAmount(total)} ${c.currency}` : '—'}</td>
                              <td style={{ color: 'var(--text-dim)', fontSize: 12 }}>
                                {c.startDate || c.endDate
                                  ? `${c.startDate ? fmtDate(c.startDate) : '—'} → ${c.endDate ? fmtDate(c.endDate) : 'open'}`
                                  : '—'}
                              </td>
                              <td>{fmtDate(c.updated)}</td>
                              <td>
                                <div className="row-actions">
                                  <button type="button" onClick={() => downloadContract(c)}>{downloadingContractId === c.id ? 'Preparing…' : 'Download PDF'}</button>
                                  <button type="button" onClick={() => openContractModal(c)}>Edit</button>
                                  <button type="button" onClick={() => duplicateContract(c)}>Duplicate</button>
                                  <button type="button" className="danger" onClick={() => deleteContract(c.id)}>Delete</button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </section>
            );
          })()}

          {tab === 'settings' && (
            <section className="tab-panel active">
              <form id="settings-form" onSubmit={saveSettings}>
                <div className="lang-edit-bar">
                  {/* The form is a dozen panels long; these jump straight to
                      one, from anywhere, since the bar stays pinned. */}
                  <nav className="content-jump" aria-label="Jump to section">
                    {CONTENT_SECTIONS.map(([label, heading]) => (
                      <button type="button" key={label} onClick={() => jumpToContentSection(heading)}>{label}</button>
                    ))}
                  </nav>
                  <div className="lang-edit-info">
                    <span className="lang-edit-title">Editing</span>
                    <div className="lang-seg">
                      <button type="button" className={editLang === 'en' ? 'active' : ''} aria-pressed={editLang === 'en'} onClick={() => setEditLang('en')}>English</button>
                      <button type="button" className={editLang === 'ar' ? 'active' : ''} aria-pressed={editLang === 'ar'} onClick={() => setEditLang('ar')}>العربية</button>
                    </div>
                  </div>
                </div>

                <div className={`content-editor ${isAr ? 'rtl-preview' : ''}`}>
                  <div className="panel">
                    <div className="panel-head"><h3>Brand</h3><span className="panel-tag">Both languages</span></div>
                    <Field label="Site name (used in page titles)">
                      <input className="neutral-input" value={settingsForm.siteName} onChange={setNeutral('siteName')} placeholder="e.g. Keda Agency" />
                    </Field>
                  </div>

                  <div className="panel">
                    <div className="panel-head"><h3>Hero section</h3><span className="panel-tag">{isAr ? 'عربي' : 'English'}</span></div>
                    <Field label="Eyebrow (small label above the headline)">
                      <input value={locVal('heroEyebrow')} onChange={setLoc('heroEyebrow')} />
                    </Field>

                    <div className="sub-block">
                      <div className="sub-block-title">Animated headline</div>
                      <div className="field-row">
                        <Field label="First line"><input value={locVal('heroLine1')} onChange={setLoc('heroLine1')} /></Field>
                        <Field label="Last line"><input value={locVal('heroLine3')} onChange={setLoc('heroLine3')} /></Field>
                      </div>
                      <label className="repeat-label">Rotating words (the middle line cycles through these)</label>
                      {settingsForm.heroWords.map((w, i) => (
                        <div className="repeat-item" key={i}>
                          <input value={w.text?.[editLang] ?? ''} onChange={(e) => updateWordText(i, e.target.value)} aria-label={`Rotating word ${i + 1}`} placeholder={isAr ? 'كلمة' : 'word'} />
                          <select value={w.color} onChange={(e) => updateWordColor(i, e.target.value)} aria-label={`Rotating word ${i + 1} colour`}>
                            {WORD_COLORS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                          </select>
                          <button type="button" className="repeat-remove" aria-label="Remove" title="Remove" onClick={() => removeWord(i)} disabled={settingsForm.heroWords.length <= 1}>✕</button>
                        </div>
                      ))}
                      <button type="button" className="repeat-add" onClick={addWord}>+ Add word</button>
                    </div>

                    <Field label="Optional fixed headline (overrides the animation when filled)">
                      <input value={locVal('heroHeading')} onChange={setLoc('heroHeading')} placeholder="Leave empty to keep the rotating headline" />
                    </Field>
                    <Field label="Paragraph"><textarea value={locVal('heroPara')} onChange={setLoc('heroPara')} /></Field>
                    <Field label="Button label"><input value={locVal('heroCtaLabel')} onChange={setLoc('heroCtaLabel')} /></Field>
                  </div>

                  <div className="panel">
                    <div className="panel-head"><h3>Teachers section</h3><span className="panel-tag">{isAr ? 'عربي' : 'English'}</span></div>
                    <Field label="Heading"><input value={locVal('teachersHeading')} onChange={setLoc('teachersHeading')} /></Field>
                    <Field label="Text"><textarea value={locVal('teachersText')} onChange={setLoc('teachersText')} /></Field>
                    <Field label="Button label (opens the packages)"><input value={locVal('teachersButton')} onChange={setLoc('teachersButton')} /></Field>
                    <label className="repeat-label">The three pieces of work shown</label>
                    {[0, 1, 2].map((n) => {
                      const id = settingsForm.teachersWorks[n] || '';
                      const options = projects.filter((p) => p.status === 'live' && p.image);
                      return (
                        <div className="repeat-item" key={n}>
                          <select
                            className="neutral-input"
                            value={id}
                            style={{ flex: '1 1 auto', width: 'auto', minWidth: 0 }}
                            aria-label={`Teachers work ${n + 1}`}
                            onChange={(e) => setSettingsForm((f) => ({ ...f, teachersWorks: [0, 1, 2].map((k) => (k === n ? e.target.value : f.teachersWorks[k] || '')) }))}
                          >
                            <option value="">— none —</option>
                            {id && !options.some((p) => p.id === id) ? <option value={id}>Current pick (not in the live work)</option> : null}
                            {options.map((p, k) => (
                              <option key={p.id} value={p.id}>{`${clients.find((c) => c.id === p.clientId)?.name || p.client || 'Work'} — ${p.title || `#${k + 1}`}`}</option>
                            ))}
                          </select>
                          {options.some((p) => p.id === id) ? (
                            <img src={sizedUrl(options.find((p) => p.id === id).image, 480)} alt="" width="44" height="55" style={{ objectFit: 'cover', borderRadius: 6 }} />
                          ) : null}
                        </div>
                      );
                    })}
                  </div>

                  <div className="panel">
                    <div className="panel-head"><h3>Services — “What We Do”</h3><span className="panel-tag">{isAr ? 'عربي' : 'English'}</span></div>
                    <div className="field-row">
                      <Field label="Eyebrow"><input value={locVal('servicesEyebrow')} onChange={setLoc('servicesEyebrow')} /></Field>
                      <Field label="Heading (Enter → bold second line)"><textarea value={locVal('servicesHeading')} onChange={setLoc('servicesHeading')} /></Field>
                    </div>
                    <label className="repeat-label">Service cards</label>
                    {settingsForm.services.map((s, i) => (
                      <div className="repeat-card" key={i}>
                        <div className="repeat-card-head">
                          <span className="repeat-num">{String(i + 1).padStart(2, '0')}</span>
                          <input value={s.title?.[editLang] ?? ''} onChange={(e) => updateService(i, 'title', e.target.value)} aria-label={`Service ${i + 1} title`} placeholder={isAr ? 'اسم الخدمة' : 'Service title'} />
                          <button type="button" className="repeat-remove" aria-label="Remove" title="Remove" onClick={() => removeService(i)} disabled={settingsForm.services.length <= 1}>✕</button>
                        </div>
                        <textarea value={s.desc?.[editLang] ?? ''} onChange={(e) => updateService(i, 'desc', e.target.value)} aria-label={`Service ${i + 1} description`} placeholder={isAr ? 'وصف قصير' : 'Short description'} />
                        <div className="repeat-subrow">
                          <input value={s.tab?.[editLang] ?? ''} onChange={(e) => updateService(i, 'tab', e.target.value)} placeholder={isAr ? 'اسم التاب (قصير)' : 'Short tab label, e.g. Branding'} aria-label="Tab label" />
                        </div>
                        <div className="repeat-subrow">
                          <input className="neutral-input" value={s.stat ?? ''} onChange={(e) => updateServiceNeutral(i, 'stat', e.target.value)} aria-label={`Service ${i + 1} big number`} placeholder="Big number, e.g. 50+" />
                          <input value={s.statLabel?.[editLang] ?? ''} onChange={(e) => updateService(i, 'statLabel', e.target.value)} placeholder={isAr ? 'بجانب الرقم، مثلًا هوية' : 'Beside the number, e.g. identities'} aria-label="Number label" />
                          <label className="show-check"><input type="checkbox" checked={s.showStat === true} onChange={(e) => updateServiceNeutral(i, 'showStat', e.target.checked)} /> Show number</label>
                        </div>
                        <textarea value={s.points?.[editLang] ?? ''} onChange={(e) => updateService(i, 'points', e.target.value)} placeholder={isAr ? 'نقاط الخدمة — سطر لكل نقطة' : 'Bullet points — one per line'} aria-label="Bullet points" style={{ marginTop: 10 }} />
                        {/* shown framed on the service's card (optional) */}
                        <div className="repeat-subrow">
                          <ImageUpload value={s.image ?? ''} onChange={(url) => updateServiceNeutral(i, 'image', url)} label="Upload card photo" />
                        </div>
                      </div>
                    ))}
                    <button type="button" className="repeat-add" onClick={addService}>+ Add service</button>
                  </div>

                  <div className="panel">
                    <div className="panel-head"><h3>Sections headings</h3><span className="panel-tag">{isAr ? 'عربي' : 'English'}</span></div>
                    <div className="field-row">
                      <Field label="Clients — eyebrow"><input value={locVal('clientsEyebrow')} onChange={setLoc('clientsEyebrow')} /></Field>
                      <Field label="Clients — heading"><textarea value={locVal('clientsHeading')} onChange={setLoc('clientsHeading')} /></Field>
                    </div>
                    <div className="field-row">
                      <Field label="Selected work — eyebrow" hint="not shown in the current design"><input value={locVal('workEyebrow')} onChange={setLoc('workEyebrow')} /></Field>
                      <Field label="Selected work — heading" hint="not shown in the current design"><textarea value={locVal('workHeading')} onChange={setLoc('workHeading')} /></Field>
                    </div>
                  </div>

                  <div className="panel">
                    <div className="panel-head"><h3>Portfolio page</h3><span className="panel-tag">{isAr ? 'عربي' : 'English'}</span></div>
                    <p className="field-hint" style={{ marginBottom: 14 }}>The full <b>/portfolio</b> page — projects come from the Projects tab.</p>
                    <div className="field-row">
                      <Field label="Eyebrow"><input value={locVal('portfolioEyebrow')} onChange={setLoc('portfolioEyebrow')} /></Field>
                      <Field label="Heading (Enter → gold second line)"><textarea value={locVal('portfolioHeading')} onChange={setLoc('portfolioHeading')} /></Field>
                    </div>
                  </div>

                  <div className="panel">
                    <div className="panel-head"><h3>Our Impact</h3><span className="panel-tag">{isAr ? 'عربي' : 'English'}</span></div>
                    <div className="field-row">
                      <Field label="Eyebrow"><input value={locVal('impactEyebrow')} onChange={setLoc('impactEyebrow')} /></Field>
                      <Field label="Heading (Enter → bold second line)"><textarea value={locVal('impactHeading')} onChange={setLoc('impactHeading')} /></Field>
                    </div>
                    <label className="repeat-label">Impact numbers</label>
                    <p className="field-hint" style={{ marginBottom: 10 }}>&quot;Auto&quot; numbers are counted from the portfolio and clients. The others appear only when they have a number and Show is ticked.</p>
                    {settingsForm.impact.map((it, i) => (
                      <div className="repeat-card" key={i}>
                        <div className="repeat-card-head">
                          <label className="show-check"><input type="checkbox" checked={it.show === true} onChange={(e) => updateImpactNeutral(i, 'show', e.target.checked)} /> Show</label>
                          <input className="neutral-input impact-value-input" readOnly={AUTO_KINDS.includes(it.kind)} title={AUTO_KINDS.includes(it.kind) ? 'Counted automatically from your portfolio and clients' : undefined} value={AUTO_KINDS.includes(it.kind) ? 'Auto' : it.value ?? ''} onChange={(e) => updateImpactNeutral(i, 'value', e.target.value)} aria-label={`Stat ${i + 1} value`} placeholder="Number" />
                          <input value={it.label?.[editLang] ?? ''} onChange={(e) => updateImpact(i, 'label', e.target.value)} aria-label={`Stat ${i + 1} label`} placeholder={isAr ? 'العنوان' : 'Label'} />
                          <select className="neutral-input" value={it.color} onChange={(e) => updateImpactNeutral(i, 'color', e.target.value)} aria-label={`Stat ${i + 1} colour`}>
                            {WORD_COLORS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                          </select>
                          <button type="button" className="repeat-remove" aria-label="Remove" title="Remove" onClick={() => removeImpact(i)} disabled={settingsForm.impact.length <= 1}>✕</button>
                        </div>
                        <textarea value={it.sub?.[editLang] ?? ''} onChange={(e) => updateImpact(i, 'sub', e.target.value)} aria-label={`Stat ${i + 1} description`} placeholder={isAr ? 'وصف قصير' : 'Short description'} />
                      </div>
                    ))}
                    <button type="button" className="repeat-add" onClick={addImpact}>+ Add number</button>
                  </div>

                  <div className="panel">
                    <div className="panel-head"><h3>About section</h3><span className="panel-tag">{isAr ? 'عربي' : 'English'}</span></div>
                    <div className="field-row">
                      <Field label="Eyebrow"><input value={locVal('aboutEyebrow')} onChange={setLoc('aboutEyebrow')} /></Field>
                      <Field label="Heading (Enter → bold second line)"><textarea value={locVal('aboutHeading')} onChange={setLoc('aboutHeading')} /></Field>
                    </div>
                    <Field label="Body text"><textarea value={locVal('aboutBody')} onChange={setLoc('aboutBody')} /></Field>
                  </div>

                  <div className="panel">
                    <div className="panel-head"><h3>About page</h3><span className="panel-tag">Mixed</span></div>
                    <p className="field-hint" style={{ marginBottom: 14 }}>The full <b>/about</b> page — reuses the &quot;About section&quot; eyebrow, heading and body above for its top heading and panel text.</p>
                    <Field label={`Panel heading (${isAr ? 'عربي' : 'English'})`}>
                      <input value={locVal('aboutPanelHeading')} onChange={setLoc('aboutPanelHeading')} placeholder="Who are we?" />
                    </Field>
                    <div className="field-row">
                      <Field label="Panel photo (optional)" hint="shown behind the “كده” card; optional">
                        <ImageUpload value={settingsForm.aboutImage ?? ''} onChange={(url) => setSettingsForm((f) => ({ ...f, aboutImage: url }))} />
                      </Field>
                      <Field label={`Vertical side label (${isAr ? 'عربي' : 'English'})`}>
                        <input value={locVal('aboutSideLabel')} onChange={setLoc('aboutSideLabel')} placeholder="KEDA" />
                      </Field>
                    </div>
                  </div>

                  <div className="panel">
                    <div className="panel-head"><h3>Contact page</h3><span className="panel-tag">{isAr ? 'عربي' : 'English'}</span></div>
                    <p className="field-hint" style={{ marginBottom: 14 }}>The big heading at the top of <b>/contact</b>. Contact email &amp; social links are set below in &quot;Contact &amp; social&quot;.</p>
                    <div className="field-row">
                      <Field label="Heading — line 1 (white)"><input value={locVal('contactHeadingLine1')} onChange={setLoc('contactHeadingLine1')} /></Field>
                      <Field label="Heading — line 2 (orange)"><input value={locVal('contactHeadingLine2')} onChange={setLoc('contactHeadingLine2')} /></Field>
                    </div>
                    <Field label="Email block label"><input value={locVal('contactDropLabel')} onChange={setLoc('contactDropLabel')} placeholder="Drop a line" /></Field>
                  </div>

                  <div className="panel">
                    <div className="panel-head"><h3>Call to action</h3><span className="panel-tag">{isAr ? 'عربي' : 'English'}</span></div>
                    <div className="field-row">
                      <Field label="Line 1 (orange)"><input value={locVal('ctaLine1')} onChange={setLoc('ctaLine1')} /></Field>
                      <Field label="Line 2 (white)"><input value={locVal('ctaLine2')} onChange={setLoc('ctaLine2')} /></Field>
                    </div>
                    <Field label="Button label"><input value={locVal('ctaButton')} onChange={setLoc('ctaButton')} /></Field>
                  </div>

                  <div className="panel">
                    <div className="panel-head"><h3>Footer</h3><span className="panel-tag">{isAr ? 'عربي' : 'English'}</span></div>
                    <Field label="Footer note (bottom line)"><input value={locVal('footerNote')} onChange={setLoc('footerNote')} /></Field>
                  </div>

                  <div className="panel">
                    <div className="panel-head"><h3>Contact &amp; social</h3><span className="panel-tag">Both languages</span></div>
                    <Field label="Contact email (shown on the contact page)">
                      <input type="email" value={settingsForm.contactEmail} onChange={setNeutral('contactEmail')} placeholder="hello@keda.studio" />
                    </Field>
                    <Field label="WhatsApp number (every WhatsApp button, the price page included)">
                      <input className="neutral-input" dir="ltr" value={settingsForm.whatsapp} onChange={setNeutral('whatsapp')} placeholder="01xxxxxxxxx" />
                    </Field>
                    <Field label={`Ready WhatsApp message (${isAr ? 'عربي' : 'English'})`}>
                      <input value={locVal('waMessage')} onChange={setLoc('waMessage')} />
                    </Field>
                    <div className="field-row">
                      <Field label="Facebook URL"><input className="neutral-input" value={settingsForm.facebookUrl} onChange={setNeutral('facebookUrl')} placeholder="https://facebook.com/…" /></Field>
                      <Field label="Instagram URL"><input className="neutral-input" value={settingsForm.instagramUrl} onChange={setNeutral('instagramUrl')} placeholder="https://instagram.com/…" /></Field>
                    </div>
                    <div className="field-row">
                      <Field label="Behance URL"><input className="neutral-input" value={settingsForm.behanceUrl} onChange={setNeutral('behanceUrl')} placeholder="https://behance.net/…" /></Field>
                      <Field label="X (Twitter) URL"><input className="neutral-input" value={settingsForm.xUrl} onChange={setNeutral('xUrl')} placeholder="https://x.com/…" /></Field>
                    </div>
                  </div>
                </div>
                <div className="save-bar">
                  <span>
                    {settingsSaved ? <b className="saved-note show">Saved ✓</b> : <>Editing the <b>{isAr ? 'Arabic' : 'English'}</b> site — one save covers both languages</>}
                  </span>
                  <button className="save-btn" type="submit">Save all changes</button>
                </div>
              </form>
            </section>
          )}

          {/* Self-contained: fetches its own data and manages its own state
              rather than threading another dozen useState hooks through this
              already-2000+-line file — see components/admin/ReportsTab.js. */}
          {tab === 'reports' && <ReportsTab />}

          {tab === 'pricing' && permissions.settings && <PricingTab />}
          {tab === 'analytics' && permissions.reports && <AnalyticsTab />}
          {tab === 'websites' && permissions.projects && <WebsitesTab />}

          {tab === 'crm' && (
            <CrmTab
              newSignal={newLeadSignal}
              query={query}
              canClients={!!permissions.clients}
              canMessages={!!permissions.messages}
              onClientCreated={(c) => setClients((prev) => (prev.some((x) => x.id === c.id) ? prev : [c, ...prev]))}
              onOpenClient={(id) => { goTab('clients'); setClientDetailId(id); }}
            />
          )}

          {tab === 'users' && isOwner && (
            <section className="tab-panel active">
              <div className="panel">
                <div className="panel-head">
                  <h3>Users</h3>
                  <span className="panel-tag">{users.length} with access</span>
                </div>
                <table>
                  <thead><tr><th>Username</th><th>Role</th><th>Can access</th><th></th></tr></thead>
                  <tbody>
                    {users.filter((u) => matches(query, u.username)).map((u) => (
                      <tr key={u.id}>
                        <td>{u.username}{u.id === currentUser.id && <span className="panel-tag" style={{ marginInlineStart: 8 }}>You</span>}</td>
                        <td>{u.role === 'owner' ? 'Owner' : 'Member'}</td>
                        <td style={{ color: 'var(--text-dim)', fontSize: 12 }}>
                          {u.role === 'owner'
                            ? 'Everything'
                            : PERMISSIONS.filter((p) => u.permissions?.[p]).map((p) => PERMISSION_LABELS[p]).join(', ') || 'Nothing yet'}
                        </td>
                        <td>
                          {u.role !== 'owner' && (
                            <div className="row-actions">
                              <button type="button" onClick={() => openUserModal(u)}>Edit</button>
                              <button type="button" className="danger" onClick={() => deleteUser(u.id)}>Delete</button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === 'account' && (
            <section className="tab-panel active">
              <div className="panel">
                <div className="panel-head"><h3>My Account</h3></div>
                <form id="account-form" onSubmit={saveAccount}>
                  <Field label="Username">
                    <input className="neutral-input" value={accountUsername} onChange={(e) => setAccountUsername(e.target.value)} autoComplete="username" />
                  </Field>
                  <Field label="New password (optional)" hint="leave blank to keep your current password">
                    <input className="neutral-input" type="password" value={accountPassword} onChange={(e) => setAccountPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
                  </Field>
                  {accountError && <p className="field-hint" style={{ color: 'var(--red)', marginBottom: 14 }}>{accountError}</p>}
                  <div className="settings-actions">
                    <button className="save-btn" type="submit">Save changes</button>
                    <span className={`saved-note ${accountSaved ? 'show' : ''}`}>Saved ✓</span>
                  </div>
                </form>
              </div>

              {isOwner && (
                <div className="panel">
                  <div className="panel-head"><h3>Data</h3></div>
                  <p className="tab-intro" style={{ marginBottom: 14 }}>
                    Download every piece of content this app stores — projects, clients, invoices, contracts,
                    reports and more — as one JSON file. Useful as a backup, or if you ever need to move this
                    site to a different Vercel account: the file is the same data, just not tied to this one.
                  </p>
                  {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a download, not a page */}
                  <a className="btn-secondary" style={{ display: 'inline-block', flex: 'none', textDecoration: 'none', textAlign: 'center' }} href="/api/admin/export-data">
                    Download full backup
                  </a>

                  <p className="tab-intro" style={{ marginTop: 26, marginBottom: 14 }}>
                    Restore from a backup file. On a freshly deployed site (after you&apos;ve completed its own
                    first-run setup), this brings everything back except user accounts — sign in with the new
                    owner login you just created, then use this. On a site that already has content,
                    <b style={{ color: 'var(--red)' }}> this replaces it — there&apos;s no undo.</b>
                  </p>
                  <label className="btn-secondary" style={{ display: 'inline-flex', flex: 'none', cursor: importBusy ? 'default' : 'pointer', opacity: importBusy ? 0.6 : 1 }}>
                    {importBusy ? 'Importing…' : 'Restore from backup file'}
                    <input type="file" accept="application/json" onChange={handleImportFile} disabled={importBusy} style={{ display: 'none' }} />
                  </label>
                  {importResult && (
                    <p className="field-hint" style={{ color: 'var(--green)', marginTop: 10 }}>
                      Imported: {Object.entries(importResult).map(([k, n]) => `${k} (${n})`).join(', ')}
                    </p>
                  )}
                  {importError && <p className="field-hint" style={{ color: 'var(--red)', marginTop: 10 }}>{importError}</p>}
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {projectModalOpen && (
        <div className="modal-overlay open">
          <div className="modal-box">
            <h3>{editingProjectId ? 'Edit Project' : 'Add Project'}</h3>
            <form onSubmit={saveProject}>
              <Field label="Title (optional)" hint="leave it empty and the photo shows on the site on its own — no name on it">
                <input value={projectForm.title} onChange={(e) => setProjectForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Sunset Coffee — Brand Identity" />
              </Field>
              <Field label="Category">
                <select value={projectForm.category} onChange={(e) => setProjectForm((f) => ({ ...f, category: e.target.value }))}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Client" hint="pick a saved client or type a name — projects group by client">
                <ClientPickSelect
                  clients={clients}
                  value={projectForm.clientId}
                  onPick={(c) => setProjectForm((f) => ({ ...f, clientId: c ? c.id : '', client: c ? c.name : f.client }))}
                />
                <input value={projectForm.client} onChange={(e) => setProjectForm((f) => ({ ...f, client: e.target.value, clientId: '' }))} placeholder="e.g. Sunset Coffee Co." />
              </Field>
              <Field label="Work included">
                <input value={projectForm.work} onChange={(e) => setProjectForm((f) => ({ ...f, work: e.target.value }))} placeholder="e.g. Logo, Guidelines, Naming" />
              </Field>
              <Field label="Photo (optional)" hint="shows in the hero cards and the showcase, and is the video's poster">
                <ImageUpload value={projectForm.image} onChange={(url) => setProjectForm((f) => ({ ...f, image: url }))} />
              </Field>
              <Field label="Video URL (optional)" hint="direct .mp4 or a Facebook / YouTube / Instagram / TikTok / Vimeo link">
                <input
                  value={projectForm.video}
                  onChange={(e) => { setProjectForm((f) => ({ ...f, video: e.target.value })); setTitleFetchError(false); }}
                  placeholder="https://…  (mp4 file or a video page link)"
                />
                {projectForm.video.trim() ? (
                  <div className="fetch-title-row">
                    <button type="button" className="btn-secondary" onClick={fetchTitleFromVideo} disabled={fetchingTitle}>
                      {fetchingTitle ? 'Fetching…' : '↺ Get title from video'}
                    </button>
                    {titleFetchError ? <span className="fetch-title-error">Couldn&apos;t read a title from that link — enter it manually.</span> : null}
                  </div>
                ) : null}
              </Field>
              <Field label="Video orientation" hint="Auto reads real files; set it for Facebook/embed links">
                <select value={projectForm.orientation} onChange={(e) => setProjectForm((f) => ({ ...f, orientation: e.target.value }))}>
                  <option value="auto">Auto</option>
                  <option value="landscape">Landscape (16:9)</option>
                  <option value="portrait">Portrait (9:16)</option>
                </select>
              </Field>
              {projectForm.video ? (
                <div className="admin-video-preview">
                  <PortfolioVideo src={projectForm.video} poster={projectForm.image} orientation={projectForm.orientation} />
                </div>
              ) : null}
              <Field label="Status">
                <select value={projectForm.status} onChange={(e) => setProjectForm((f) => ({ ...f, status: e.target.value }))}>
                  <option value="live">Live — visible on homepage</option>
                  <option value="draft">Draft — hidden from homepage</option>
                </select>
              </Field>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setProjectModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save project</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {clientModalOpen && (
        <div className="modal-overlay open">
          <div className="modal-box">
            <h3>{editingClientId ? 'Edit Client' : 'Add Client'}</h3>
            <form onSubmit={saveClient}>
              <Field label="Client name">
                <input value={clientForm.name} onChange={(e) => setClientForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Sunset Coffee Co." required />
              </Field>
              <Field label="Logo (optional)" hint="shows in the clients bar — without one, the name is shown instead. A PNG with a transparent background works best.">
                <ImageUpload value={clientForm.logo} onChange={(url) => setClientForm((f) => ({ ...f, logo: url }))} label="Upload logo" />
              </Field>
              <Field label="Card cover (optional)" hint="the homepage card already cycles through this client's project photos; set this only to pin one design at the front">
                <ImageUpload value={clientForm.cardImage} onChange={(url) => setClientForm((f) => ({ ...f, cardImage: url }))} label="Upload cover" />
              </Field>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setClientModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save client</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {invoiceModalOpen && (
        <div className="modal-overlay open">
          <div className="modal-box modal-box-wide">
            <h3>{editingInvoiceId ? 'Edit Invoice' : 'New Invoice'}</h3>
            <form onSubmit={saveInvoice}>
              <div className="field-row">
                <Field label="Project name">
                  <input value={invoiceForm.projectName} onChange={(e) => setInvoiceForm((f) => ({ ...f, projectName: e.target.value }))} placeholder="Project name" required />
                </Field>
                <Field label="Client (optional)" hint="pick a saved client or type a name">
                  <ClientPickSelect
                    clients={clients}
                    value={invoiceForm.clientId}
                    onPick={(c) => setInvoiceForm((f) => ({ ...f, clientId: c ? c.id : '', clientName: c ? c.name : f.clientName }))}
                  />
                  <input value={invoiceForm.clientName} onChange={(e) => setInvoiceForm((f) => ({ ...f, clientName: e.target.value, clientId: '' }))} placeholder="Client name" />
                </Field>
              </div>

              <div className="field-row">
                <Field label="Status">
                  <select value={invoiceForm.status} onChange={(e) => setInvoiceForm((f) => ({ ...f, status: e.target.value }))}>
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="paid">Paid</option>
                  </select>
                </Field>
                <Field label="Issue date (optional)">
                  <input type="date" className="neutral-input" value={invoiceForm.issueDate} onChange={(e) => setInvoiceForm((f) => ({ ...f, issueDate: e.target.value }))} />
                </Field>
                <Field label="Due date (optional)">
                  <input type="date" className="neutral-input" value={invoiceForm.dueDate} onChange={(e) => setInvoiceForm((f) => ({ ...f, dueDate: e.target.value }))} />
                </Field>
              </div>

              <label className="repeat-label">Deliverables</label>
              {invoiceForm.sections.map((s, i) => (
                <div className="repeat-card" key={i}>
                  <div className="repeat-card-head">
                    <span className="repeat-num">{String(i + 1).padStart(2, '0')}</span>
                    <input value={s.title} onChange={(e) => updateInvoiceSection(i, 'title', e.target.value)} aria-label={`Deliverable group ${i + 1} name`} placeholder="Deliverable group name" />
                    <input className="neutral-input" style={{ flex: 'none', width: 130 }} value={s.price} onChange={(e) => updateInvoiceSection(i, 'price', e.target.value)} aria-label={`Deliverable group ${i + 1} price`} placeholder="Price" />
                    <button type="button" className="repeat-remove" aria-label="Remove" title="Remove" onClick={() => removeInvoiceSection(i)} disabled={invoiceForm.sections.length <= 1}>✕</button>
                  </div>
                  <textarea
                    className="items-textarea"
                    rows={6}
                    value={s.items.join('\n')}
                    onChange={(e) => updateInvoiceSectionItems(i, e.target.value)}
                    aria-label={`Deliverable group ${i + 1} items, one per line`}
                    placeholder={'One deliverable per line, e.g.\nMascot Logo Design\nBrand Color Palette\nTypography Selection'}
                  />
                </div>
              ))}
              <button type="button" className="repeat-add" onClick={addInvoiceSection}>+ Add deliverable group</button>

              <div className="field-row" style={{ marginTop: 16 }}>
                <Field label="Discount (optional)">
                  <input className="neutral-input" value={invoiceForm.discount} onChange={(e) => setInvoiceForm((f) => ({ ...f, discount: e.target.value }))} placeholder="0" />
                </Field>
                <Field label="Currency">
                  <input className="neutral-input" value={invoiceForm.currency} onChange={(e) => setInvoiceForm((f) => ({ ...f, currency: e.target.value }))} placeholder="LE" />
                </Field>
              </div>

              {(() => {
                const { subtotal, discount, total } = invoiceTotals(invoiceForm);
                return (
                  <div className="invoice-totals-preview">
                    <span>Subtotal <b>{formatAmount(subtotal)} {invoiceForm.currency}</b></span>
                    {discount > 0 && <span>Discount <b>−{formatAmount(discount)} {invoiceForm.currency}</b></span>}
                    <span>Total <b>{formatAmount(total)} {invoiceForm.currency}</b></span>
                  </div>
                );
              })()}

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setInvoiceModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save invoice</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {planModalOpen && (
        <div className="modal-overlay open">
          <div className="modal-box modal-box-wide">
            <h3>{editingPlanId ? 'Edit Plan' : 'New Plan'}</h3>
            <form onSubmit={savePlan}>
              <Field label="Plan name">
                <input value={planForm.name} onChange={(e) => setPlanForm((f) => ({ ...f, name: e.target.value }))} placeholder="Plan name" required />
              </Field>
              <Field label="Short description (optional)">
                <input value={planForm.description} onChange={(e) => setPlanForm((f) => ({ ...f, description: e.target.value }))} placeholder="One line summary" />
              </Field>
              <div className="field-row">
                <Field label="Price">
                  <input className="neutral-input" value={planForm.price} onChange={(e) => setPlanForm((f) => ({ ...f, price: e.target.value }))} placeholder="6,000" />
                </Field>
                <Field label="Currency">
                  <input className="neutral-input" value={planForm.currency} onChange={(e) => setPlanForm((f) => ({ ...f, currency: e.target.value }))} placeholder="LE" />
                </Field>
                <Field label="Cycle (optional)" hint="e.g. month, year">
                  <input className="neutral-input" value={planForm.cycle} onChange={(e) => setPlanForm((f) => ({ ...f, cycle: e.target.value }))} placeholder="month" />
                </Field>
              </div>
              <Field label="What's included" hint="one line per item">
                <textarea
                  className="items-textarea"
                  rows={8}
                  value={planForm.items.join('\n')}
                  onChange={(e) => updatePlanItems(e.target.value)}
                  placeholder={'e.g.\nPage management (Facebook, Instagram, YouTube)\nMonthly content plan\nPost design and creative production\nCopywriting and hashtags\nScheduling and community engagement'}
                />
              </Field>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setPlanModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save plan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {proposalModalOpen && (
        <div className="modal-overlay open">
          <div className="modal-box">
            <h3>Send &ldquo;{proposalPlan?.name}&rdquo; as a Proposal</h3>
            <form onSubmit={downloadProposal}>
              <Field label="Client / company name (optional)" hint="shown as “Prepared for …” on the PDF">
                <input value={proposalClientName} onChange={(e) => setProposalClientName(e.target.value)} placeholder="e.g. Cartellino Rosso" />
              </Field>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setProposalModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={downloadingProposal}>
                  {downloadingProposal ? 'Preparing…' : 'Download proposal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {contractModalOpen && (
        <div className="modal-overlay open">
          <div className="modal-box modal-box-wide">
            <h3>
              {editingContractId ? 'Edit' : 'New'} {contractForm.partyType === 'employee' ? 'Team' : 'Client'} Contract
            </h3>
            <form onSubmit={saveContract}>
              <Field label="Contract title">
                <input value={contractForm.title} onChange={(e) => setContractForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Design Services Agreement" required />
              </Field>
              <div className="field-row">
                <Field label="This contract is for">
                  <select value={contractForm.partyType} onChange={(e) => setContractForm((f) => ({ ...f, partyType: e.target.value }))}>
                    <option value="client">A client</option>
                    <option value="employee">A team member</option>
                  </select>
                </Field>
                <Field label={contractForm.partyType === 'employee' ? 'Team member name' : 'Client name'}>
                  {contractForm.partyType !== 'employee' && (
                    <ClientPickSelect
                      clients={clients}
                      value={contractForm.clientId}
                      onPick={(c) => setContractForm((f) => ({ ...f, clientId: c ? c.id : '', partyName: c ? c.name : f.partyName }))}
                    />
                  )}
                  <input value={contractForm.partyName} onChange={(e) => setContractForm((f) => ({ ...f, partyName: e.target.value, clientId: '' }))} placeholder={contractForm.partyType === 'employee' ? 'Person name' : 'Person or company name'} />
                </Field>
              </div>
              <div className="field-row">
                <Field label="Role (optional)" hint={contractForm.partyType === 'employee' ? 'e.g. Designer' : 'e.g. Retainer'}>
                  <input value={contractForm.role} onChange={(e) => setContractForm((f) => ({ ...f, role: e.target.value }))} placeholder="Role" />
                </Field>
                <Field label="Start date (optional)">
                  <input type="date" className="neutral-input" value={contractForm.startDate} onChange={(e) => setContractForm((f) => ({ ...f, startDate: e.target.value }))} />
                </Field>
                <Field label="End date (optional)">
                  <input type="date" className="neutral-input" value={contractForm.endDate} onChange={(e) => setContractForm((f) => ({ ...f, endDate: e.target.value }))} />
                </Field>
              </div>

              <label className="repeat-label">
                {contractForm.partyType === 'employee' ? 'Role & responsibilities' : 'Scope of work & deliverables'}
              </label>
              {contractForm.items.map((it, i) => (
                <div className="repeat-item" key={i}>
                  <input value={it.label} onChange={(e) => updateContractItem(i, 'label', e.target.value)} aria-label={`Item ${i + 1}`} placeholder={contractForm.partyType === 'employee' ? 'What they will do (e.g. Social media designs)' : 'What will be delivered (e.g. Logo design)'} />
                  <input className="neutral-input" style={{ flex: 'none', width: 90 }} value={it.quantity} onChange={(e) => updateContractItem(i, 'quantity', e.target.value)} aria-label={`Item ${i + 1} quantity`} placeholder="Qty" />
                  <input className="neutral-input" style={{ flex: 'none', width: 110 }} value={it.amount} onChange={(e) => updateContractItem(i, 'amount', e.target.value)} aria-label={`Item ${i + 1} amount`} placeholder="Amount" />
                  <button type="button" className="repeat-remove" aria-label="Remove" title="Remove" onClick={() => removeContractItem(i)} disabled={contractForm.items.length <= 1}>✕</button>
                </div>
              ))}
              <button type="button" className="repeat-add" onClick={addContractItem}>+ Add item</button>

              <div className="field-row" style={{ marginTop: 16 }}>
                <Field label="Currency">
                  <input className="neutral-input" value={contractForm.currency} onChange={(e) => setContractForm((f) => ({ ...f, currency: e.target.value }))} placeholder="LE" />
                </Field>
                <div className="field" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                  <div className="invoice-totals-preview" style={{ marginTop: 0 }}>
                    <span>Total <b>{formatAmount(contractTotal(contractForm))} {contractForm.currency}</b></span>
                  </div>
                </div>
              </div>

              <Field label="Terms & details" hint="one point per line">
                <textarea
                  className="items-textarea"
                  rows={7}
                  value={contractForm.terms}
                  onChange={(e) => setContractForm((f) => ({ ...f, terms: e.target.value }))}
                  placeholder={'Write the agreement details here, e.g.\nRevisions: up to 3 rounds per deliverable.\nPayment is made monthly within 5 days of month end.\nAll source files remain the property of KEDA.'}
                />
              </Field>
              <Field label="Notes (optional)">
                <textarea value={contractForm.notes} onChange={(e) => setContractForm((f) => ({ ...f, notes: e.target.value }))} placeholder="Anything else worth noting" />
              </Field>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setContractModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save contract</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {userModalOpen && (
        <div className="modal-overlay open">
          <div className="modal-box">
            <h3>{editingUserId ? 'Edit User' : 'Add User'}</h3>
            <form onSubmit={saveUser}>
              <Field label="Username">
                <input value={userForm.username} onChange={(e) => setUserForm((f) => ({ ...f, username: e.target.value }))} placeholder="Username" autoComplete="off" />
              </Field>
              <Field label={editingUserId ? 'New password (optional)' : 'Password'} hint={editingUserId ? 'leave blank to keep their current password' : 'at least 8 characters'}>
                <input type="password" value={userForm.password} onChange={(e) => setUserForm((f) => ({ ...f, password: e.target.value }))} placeholder="••••••••" autoComplete="new-password" />
              </Field>
              <label className="repeat-label">Can access</label>
              <div className="permissions-grid">
                {PERMISSIONS.map((key) => (
                  <label className="permission-check" key={key}>
                    <input type="checkbox" checked={userForm.permissions[key]} onChange={() => toggleUserPermission(key)} />
                    {PERMISSION_LABELS[key]}
                  </label>
                ))}
              </div>
              {userFormError && <p className="field-hint" style={{ color: 'var(--red)', marginTop: 14 }}>{userFormError}</p>}
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setUserModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save user</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
