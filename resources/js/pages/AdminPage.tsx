import { useEffect, useMemo, useState } from 'react';
import type { FC } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Award,
  CheckCircle2,
  FileText,
  FolderKanban,
  Inbox,
  KeyRound,
  Layers,
  LogOut,
  MessageSquareQuote,
  Plus,
  RotateCcw,
  Settings,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import { usePortfolioStore } from '../data/store';
import type {
  ArticleStatus,
  ContactMessageStatus,
  ProjectStatus,
} from '../data/types';
import { MarkdownRenderer } from '../lib/markdown';
import { setDocumentMeta } from '../lib/seo';

type AdminTab =
  | 'overview'
  | 'projects'
  | 'articles'
  | 'certificates'
  | 'messages'
  | 'testimonials'
  | 'team'
  | 'skills'
  | 'settings';

export const AdminPage: FC = () => {
  const {
    data,
    addProject,
    updateProject,
    deleteProject,
    addArticle,
    updateArticle,
    deleteArticle,
    addCertificate,
    deleteCertificate,
    addTestimonial,
    updateTestimonial,
    deleteTestimonial,
    updateTeamMember,
    addSkillGroup,
    deleteSkillGroup,
    updateSettings,
    fetchAdminMessages,
    updateMessageStatus,
    updateMessageNote,
    deleteMessage,
    resetToSeed,
  } = usePortfolioStore();

  // Enforce noindex on /admin
  useEffect(() => {
    setDocumentMeta({
      title: 'Admin — Fills Code',
      description: 'Protected workspace for Fills Code portfolio management.',
    });
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  // Auth state
  const [authStep, setAuthStep] = useState<'credentials' | 'totp' | 'authenticated'>(() => {
    if (
      typeof window !== 'undefined' &&
      window.sessionStorage.getItem('fc_admin_auth') === '1' &&
      window.sessionStorage.getItem('fc_admin_token')
    ) {
      return 'authenticated';
    }
    return 'credentials';
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [pendingToken, setPendingToken] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [activeAdmin, setActiveAdmin] = useState('Admin');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Projects state
  const [projTitleEn, setProjTitleEn] = useState('');
  const [projTitleId, setProjTitleId] = useState('');
  const [projCategory, setProjCategory] = useState('Web Development');
  const [projSummary, setProjSummary] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projCover, setProjCover] = useState('/assets/porto/Thumbnail_03_DuitAI.jpg');
  const [projTags, setProjTags] = useState('React, TypeScript, Tailwind');
  const [projStatus, setProjStatus] = useState<ProjectStatus>('published');

  // Articles state (with live Markdown preview)
  const [artTitleEn, setArtTitleEn] = useState('');
  const [artTitleId, setArtTitleId] = useState('');
  const [artCategory, setArtCategory] = useState('Engineering');
  const [artExcerpt, setArtExcerpt] = useState('');
  const [artContent, setArtContent] = useState(
    '## Heading\n\nWrite your article in **Markdown** with live preview.\n\n```ts\nconst hello = "Fills Code";\n```'
  );
  const [artStatus, setArtStatus] = useState<ArticleStatus>('published');

  // Certificates state
  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certDate, setCertDate] = useState('2026-01-15');
  const [certCredId, setCertCredId] = useState('');
  const [certCredUrl, setCertCredUrl] = useState('');

  // Messages filter
  const [msgFilter, setMsgFilter] = useState<'all' | ContactMessageStatus>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Testimonials state
  const [testiName, setTestiName] = useState('');
  const [testiRole, setTestiRole] = useState('');
  const [testiCompany, setTestiCompany] = useState('');
  const [testiQuote, setTestiQuote] = useState('');
  const [testiRating, setTestiRating] = useState(5);
  const [testiVerified, setTestiVerified] = useState(true);

  // Skill group state
  const [skillGroupTitle, setSkillGroupTitle] = useState('');
  const [skillGroupDesc, setSkillGroupDesc] = useState('');
  const [skillItemsCsv, setSkillItemsCsv] = useState('');

  // Settings state
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Load inbox messages from backend whenever authenticated & viewing Inbox (or on initial auth)
  useEffect(() => {
    if (authStep === 'authenticated' && activeTab === 'messages') {
      void fetchAdminMessages();
    }
  }, [authStep, activeTab, fetchAdminMessages]);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsLoggingIn(true);

    const email = loginEmail.trim();

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email,
          password: loginPassword,
        }),
      });

      const body = (await res.json().catch(() => null)) as {
        ok?: boolean;
        requiresTotp?: boolean;
        pendingToken?: string;
        token?: string;
        name?: string;
        user?: { name?: string };
        error?: string;
        message?: string;
      } | null;

      if (!res.ok) {
        setAuthError(body?.error || body?.message || 'Invalid email or password.');
        return;
      }

      setActiveAdmin(body?.user?.name || body?.name || 'Admin');

      if (body?.requiresTotp) {
        if (!body.pendingToken) {
          setAuthError('Missing verification challenge from server.');
          return;
        }
        setPendingToken(body.pendingToken);
        setTotpCode('');
        setAuthStep('totp');
        return;
      }

      if (!body?.token) {
        setAuthError('Authentication failed: missing session token.');
        return;
      }

      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem('fc_admin_token', body.token);
        window.sessionStorage.setItem('fc_admin_auth', '1');
      }
      setLoginPassword('');
      setAuthStep('authenticated');
    } catch {
      setAuthError('Unable to reach authentication server.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleTotpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const code = totpCode.trim();
    if (!/^\d{6}$/.test(code)) {
      setAuthError('Enter a valid 6-digit authenticator code.');
      return;
    }

    setIsLoggingIn(true);
    try {
      const res = await fetch('/api/admin/verify-totp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          pendingToken,
          code,
        }),
      });

      const body = (await res.json().catch(() => null)) as {
        ok?: boolean;
        token?: string;
        user?: { name?: string };
        error?: string;
        message?: string;
      } | null;

      if (!res.ok || !body?.token) {
        setAuthError(body?.error || body?.message || 'Invalid authenticator code.');
        return;
      }

      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem('fc_admin_token', body.token);
        window.sessionStorage.setItem('fc_admin_auth', '1');
      }
      setPendingToken('');
      setTotpCode('');
      setLoginPassword('');
      setAuthStep('authenticated');
    } catch {
      setAuthError('Unable to verify authenticator code.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      const token = window.sessionStorage.getItem('fc_admin_token');
      if (token) {
        void fetch('/api/admin/logout', {
          method: 'POST',
          headers: { 'X-Admin-Token': token },
        }).catch(() => {});
      }
      window.sessionStorage.removeItem('fc_admin_auth');
      window.sessionStorage.removeItem('fc_admin_token');
    }
    setPendingToken('');
    setTotpCode('');
    setLoginPassword('');
    setAuthStep('credentials');
  };

  const filteredMessages = useMemo(() => {
    if (msgFilter === 'all') return data.messages;
    return data.messages.filter((m) => m.status === msgFilter);
  }, [data.messages, msgFilter]);

  if (authStep !== 'authenticated') {
    return (
      <div className="min-h-screen bg-[#08090D] text-[#F4F5FA] flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md rounded-[28px] glass-panel p-8 border border-white/15 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8975FF]/15 border border-[#8975FF]/30 text-[#A99BFF]">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Fills Code Admin</h1>
              <p className="text-xs text-[#737989]">Protected Workspace · Noindex</p>
            </div>
          </div>

          {authStep === 'credentials' ? (
            <form onSubmit={handleCredentialsSubmit} autoComplete="off" className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#A5A9B7] mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  name="admin_email"
                  autoComplete="off"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@fillscode.tech"
                  className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-4 py-2.5 text-sm text-[#F4F5FA] focus:border-[#8975FF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#A5A9B7] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  name="admin_password"
                  autoComplete="new-password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-4 py-2.5 text-sm text-[#F4F5FA] focus:border-[#8975FF] focus:outline-none"
                />
              </div>

              {authError && <p className="text-xs text-rose-300">{authError}</p>}

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full rounded-full bg-white py-3 text-sm font-semibold text-[#08090D] hover:bg-white/90 disabled:opacity-60 cursor-pointer"
              >
                {isLoggingIn ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleTotpSubmit} autoComplete="off" className="space-y-4">
              <div className="rounded-xl border border-[#8975FF]/25 bg-[#8975FF]/10 p-3.5 text-xs text-[#D2D6E4]">
                <p className="font-semibold text-[#A99BFF] mb-1">2FA TOTP Verification ({activeAdmin})</p>
                <p>Enter the 6-digit verification code from your authenticator app.</p>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#A5A9B7] mb-1.5">
                  6-Digit Authenticator Code
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-[#737989]" />
                  <input
                    type="text"
                    name="totp_code"
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#0D0F16] pl-10 pr-4 py-2.5 font-mono text-sm tracking-[0.25em] text-[#F4F5FA] focus:border-[#8975FF] focus:outline-none"
                  />
                </div>
              </div>

              {authError && <p className="text-xs text-rose-300">{authError}</p>}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPendingToken('');
                    setTotpCode('');
                    setAuthError('');
                    setAuthStep('credentials');
                  }}
                  className="flex-1 rounded-full border border-white/15 py-2.5 text-sm text-[#A5A9B7] hover:text-white cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="flex-1 rounded-full bg-gradient-to-r from-[#8975FF] to-[#668BFF] py-2.5 text-sm font-semibold text-[#08090D] disabled:opacity-60 cursor-pointer"
                >
                  {isLoggingIn ? 'Verifying...' : 'Verify & Enter'}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-white/10 text-center">
            <Link to="/" className="text-xs text-[#737989] hover:text-[#F4F5FA]">
              ← Return to Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview & Logs', icon: <Activity className="h-4 w-4" /> },
    { id: 'projects', label: `Projects (${data.projects.length})`, icon: <FolderKanban className="h-4 w-4" /> },
    { id: 'articles', label: `Articles (${data.articles.length})`, icon: <FileText className="h-4 w-4" /> },
    { id: 'certificates', label: `Certificates (${data.certificates.length})`, icon: <Award className="h-4 w-4" /> },
    { id: 'messages', label: `Inbox (${data.messages.length})`, icon: <Inbox className="h-4 w-4" /> },
    { id: 'testimonials', label: `Testimonials (${data.testimonials.length})`, icon: <MessageSquareQuote className="h-4 w-4" /> },
    { id: 'team', label: 'Team', icon: <Users className="h-4 w-4" /> },
    { id: 'skills', label: 'Skills', icon: <Layers className="h-4 w-4" /> },
    { id: 'settings', label: 'Site Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#08090D] text-[#F4F5FA]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0D0F16]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8975FF]/20 font-bold text-[#A99BFF]">
              FW
            </span>
            <div>
              <div className="text-sm font-bold">Fills Code Admin</div>
              <div className="text-[11px] text-[#737989]">Signed in as {activeAdmin}</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-[#A5A9B7] hover:text-white"
            >
              View Site
            </Link>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all portfolio data to default seed?')) {
                  resetToSeed();
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-[#A5A9B7] hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Seed</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/10 px-3.5 py-1.5 text-xs text-rose-200 hover:bg-rose-500/20 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-5 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3 space-y-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#8975FF]/20 text-[#F4F5FA] border border-[#8975FF]/40'
                  : 'text-[#A5A9B7] hover:bg-white/[0.04] hover:text-[#F4F5FA]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9 space-y-6">
          {/* OVERVIEW & ACTIVITY LOG */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Projects', val: data.projects.length },
                  { label: 'Articles', val: data.articles.length },
                  { label: 'Certificates', val: data.certificates.length },
                  { label: 'Inbox Messages', val: data.messages.length },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl glass-panel p-5">
                    <div className="text-2xl font-bold text-[#F4F5FA]">{stat.val}</div>
                    <div className="text-xs text-[#737989] mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl glass-panel p-6">
                <h2 className="text-lg font-bold mb-4">Activity Log</h2>
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {data.activityLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0D0F16]/70 px-4 py-3 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[#A99BFF]">{log.actor}</span>{' '}
                        <span className="text-[#A5A9B7]">{log.summary}</span>
                      </div>
                      <span className="font-mono text-[#737989]">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PROJECTS CRUD */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!projTitleEn.trim()) return;
                  const slug = projTitleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                  addProject({
                    slug: { en: slug, id: slug },
                    title: { en: projTitleEn.trim(), id: projTitleId.trim() || projTitleEn.trim() },
                    category: { en: projCategory, id: projCategory },
                    summary: { en: projSummary, id: projSummary },
                    description: { en: projDesc || projSummary, id: projDesc || projSummary },
                    cover: projCover,
                    gallery: [],
                    tags: projTags.split(',').map((t) => t.trim()).filter(Boolean),
                    status: projStatus,
                    featured: true,
                    order: data.projects.length + 1,
                    year: String(new Date().getFullYear()),
                  });
                  setProjTitleEn('');
                  setProjTitleId('');
                  setProjSummary('');
                  setProjDesc('');
                }}
                className="rounded-2xl glass-panel p-6 space-y-4"
              >
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Plus className="h-4 w-4 text-[#8975FF]" /> Add Project
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    placeholder="Title (EN) *"
                    required
                    value={projTitleEn}
                    onChange={(e) => setProjTitleEn(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                  <input
                    placeholder="Title (ID)"
                    value={projTitleId}
                    onChange={(e) => setProjTitleId(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                  <input
                    placeholder="Category"
                    value={projCategory}
                    onChange={(e) => setProjCategory(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                  <select
                    value={projStatus}
                    onChange={(e) => setProjStatus(e.target.value as ProjectStatus)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="concept">Concept</option>
                    <option value="in-progress">In Progress</option>
                  </select>
                </div>
                <input
                  placeholder="Cover Image URL"
                  value={projCover}
                  onChange={(e) => setProjCover(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                />
                <input
                  placeholder="Tags (comma-separated)"
                  value={projTags}
                  onChange={(e) => setProjTags(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                />
                <input
                  placeholder="One-line summary"
                  value={projSummary}
                  onChange={(e) => setProjSummary(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  placeholder="Full case study description (Markdown supported)"
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#08090D] cursor-pointer"
                >
                  Save Project
                </button>
              </form>

              <div className="space-y-3">
                {data.projects.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl glass-panel p-4"
                  >
                    <div>
                      <div className="font-semibold">{p.title.en}</div>
                      <div className="text-xs text-[#737989]">
                        {p.category.en} · {p.status} · {p.tags.join(', ')}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateProject(p.id, {
                            status: p.status === 'published' ? 'concept' : 'published',
                          })
                        }
                        className="rounded-lg border border-white/15 px-3 py-1.5 text-xs hover:border-[#8975FF] cursor-pointer"
                      >
                        Toggle Status
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete project "${p.title.en}"?`)) deleteProject(p.id);
                        }}
                        className="rounded-lg border border-rose-400/30 p-1.5 text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                        aria-label={`Delete ${p.title.en}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ARTICLES CRUD WITH LIVE MARKDOWN PREVIEW */}
          {activeTab === 'articles' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!artTitleEn.trim()) return;
                  const slug = artTitleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                  const words = artContent.trim().split(/\s+/).length;
                  addArticle({
                    slug: { en: slug, id: slug },
                    title: { en: artTitleEn.trim(), id: artTitleId.trim() || artTitleEn.trim() },
                    excerpt: { en: artExcerpt, id: artExcerpt },
                    content: { en: artContent, id: artContent },
                    cover: '/assets/porto/Thumbnail_02_Kota_Lama_Semarang.jpg',
                    category: { en: artCategory, id: artCategory },
                    tags: ['web', 'engineering'],
                    status: artStatus,
                    publishedAt: new Date().toISOString().slice(0, 10),
                    readingTimeMinutes: Math.max(1, Math.ceil(words / 200)),
                    author: activeAdmin === 'Saxs' ? 'Saxs' : 'Fills',
                  });
                  setArtTitleEn('');
                  setArtTitleId('');
                  setArtExcerpt('');
                }}
                className="rounded-2xl glass-panel p-6 space-y-4"
              >
                <h2 className="text-lg font-bold">Write Article (Live Markdown Preview)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    placeholder="Title (EN) *"
                    required
                    value={artTitleEn}
                    onChange={(e) => setArtTitleEn(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                  <input
                    placeholder="Title (ID)"
                    value={artTitleId}
                    onChange={(e) => setArtTitleId(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                  <select
                    value={artStatus}
                    onChange={(e) => setArtStatus(e.target.value as ArticleStatus)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    placeholder="Category"
                    value={artCategory}
                    onChange={(e) => setArtCategory(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                  <input
                    placeholder="Short excerpt"
                    value={artExcerpt}
                    onChange={(e) => setArtExcerpt(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                </div>

                {/* Split-pane Markdown Editor + Live Preview */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <textarea
                    rows={10}
                    value={artContent}
                    onChange={(e) => setArtContent(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#0D0F16] p-4 font-mono text-xs leading-relaxed"
                  />
                  <div className="rounded-xl border border-white/10 bg-[#0D0F16]/60 p-4 max-h-[260px] overflow-y-auto">
                    <div className="text-[10px] uppercase tracking-widest text-[#737989] mb-2">
                      Live Preview
                    </div>
                    <MarkdownRenderer content={artContent} />
                  </div>
                </div>

                <button
                  type="submit"
                  className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#08090D] cursor-pointer"
                >
                  Save Article
                </button>
              </form>

              <div className="space-y-3">
                {data.articles.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl glass-panel p-4"
                  >
                    <div>
                      <div className="font-semibold">{a.title.en}</div>
                      <div className="text-xs text-[#737989]">
                        {a.status} · {a.publishedAt} · {a.readingTimeMinutes} min read
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateArticle(a.id, {
                            status: a.status === 'published' ? 'draft' : 'published',
                          })
                        }
                        className="rounded-lg border border-white/15 px-3 py-1.5 text-xs cursor-pointer"
                      >
                        {a.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete article "${a.title.en}"?`)) deleteArticle(a.id);
                        }}
                        className="rounded-lg border border-rose-400/30 p-1.5 text-rose-300 cursor-pointer"
                        aria-label={`Delete ${a.title.en}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CERTIFICATES */}
          {activeTab === 'certificates' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!certTitle.trim()) return;
                  addCertificate({
                    title: { en: certTitle.trim(), id: certTitle.trim() },
                    issuer: certIssuer.trim() || 'Issuer',
                    issuedAt: certDate,
                    credentialId: certCredId.trim() || undefined,
                    credentialUrl: certCredUrl.trim() || undefined,
                    image: '/assets/porto/Thumbnail_04_PT_Gumelar_Enterprise.jpg',
                    featured: true,
                    order: data.certificates.length + 1,
                  });
                  setCertTitle('');
                  setCertIssuer('');
                  setCertCredId('');
                  setCertCredUrl('');
                }}
                className="rounded-2xl glass-panel p-6 space-y-4"
              >
                <h2 className="text-lg font-bold">Add Certificate</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    placeholder="Certificate Title *"
                    required
                    value={certTitle}
                    onChange={(e) => setCertTitle(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                  <input
                    placeholder="Issuer *"
                    required
                    value={certIssuer}
                    onChange={(e) => setCertIssuer(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                  <input
                    type="date"
                    value={certDate}
                    onChange={(e) => setCertDate(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                  <input
                    placeholder="Credential ID"
                    value={certCredId}
                    onChange={(e) => setCertCredId(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                </div>
                <input
                  placeholder="Credential Verification URL"
                  value={certCredUrl}
                  onChange={(e) => setCertCredUrl(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#08090D] cursor-pointer"
                >
                  Add Certificate
                </button>
              </form>

              <div className="space-y-3">
                {data.certificates.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-4 rounded-2xl glass-panel p-4"
                  >
                    <div>
                      <div className="font-semibold">{c.title.en}</div>
                      <div className="text-xs text-[#737989]">
                        {c.issuer} · {c.issuedAt}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete certificate "${c.title.en}"?`)) deleteCertificate(c.id);
                      }}
                      className="rounded-lg border border-rose-400/30 p-1.5 text-rose-300 cursor-pointer"
                      aria-label={`Delete ${c.title.en}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CONTACT INBOX */}
          {activeTab === 'messages' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'new', 'read', 'replied', 'archived', 'spam'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setMsgFilter(st)}
                    className={`rounded-full px-3.5 py-1.5 text-xs uppercase tracking-wider cursor-pointer ${
                      msgFilter === st
                        ? 'bg-white text-[#08090D] font-semibold'
                        : 'border border-white/15 text-[#A5A9B7]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {filteredMessages.length === 0 ? (
                <div className="rounded-2xl glass-panel p-8 text-center text-sm text-[#737989]">
                  No messages in this filter.
                </div>
              ) : (
                filteredMessages.map((msg) => (
                  <div key={msg.id} className="rounded-2xl glass-panel p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold">
                          {msg.name}{' '}
                          <span className="text-xs font-normal text-[#A99BFF]">({msg.email})</span>
                        </div>
                        <div className="text-xs text-[#737989]">
                          {msg.subject || 'No subject'} · {new Date(msg.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={msg.status}
                          onChange={(e) =>
                            updateMessageStatus(msg.id, e.target.value as ContactMessageStatus)
                          }
                          className="rounded-lg border border-white/15 bg-[#0D0F16] px-2.5 py-1 text-xs"
                        >
                          <option value="new">New</option>
                          <option value="read">Read</option>
                          <option value="replied">Replied</option>
                          <option value="archived">Archived</option>
                          <option value="spam">Spam</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Delete this message?')) deleteMessage(msg.id);
                          }}
                          className="rounded-lg border border-rose-400/30 p-1.5 text-rose-300 cursor-pointer"
                          aria-label="Delete message"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-[#D2D6E4] bg-[#0D0F16]/60 rounded-xl p-3.5">
                      {msg.message}
                    </p>

                    <div className="flex gap-2">
                      <input
                        placeholder="Internal reply note..."
                        value={noteDrafts[msg.id] ?? msg.internalNote ?? ''}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [msg.id]: e.target.value }))
                        }
                        className="flex-1 rounded-xl border border-white/15 bg-[#0D0F16] px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateMessageNote(msg.id, noteDrafts[msg.id] ?? msg.internalNote ?? '')
                        }
                        className="rounded-xl border border-white/15 px-3 py-1.5 text-xs hover:border-[#8975FF] cursor-pointer"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TESTIMONIALS */}
          {activeTab === 'testimonials' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!testiName.trim() || !testiQuote.trim()) return;
                  addTestimonial({
                    name: testiName.trim(),
                    role: { en: testiRole.trim(), id: testiRole.trim() },
                    company: testiCompany.trim() || undefined,
                    quote: { en: testiQuote.trim(), id: testiQuote.trim() },
                    rating: testiRating,
                    verified: testiVerified,
                    consentGiven: true,
                    status: 'published',
                  });
                  setTestiName('');
                  setTestiRole('');
                  setTestiCompany('');
                  setTestiQuote('');
                }}
                className="rounded-2xl glass-panel p-6 space-y-4"
              >
                <h2 className="text-lg font-bold">Add Testimonial</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    placeholder="Client Name *"
                    required
                    value={testiName}
                    onChange={(e) => setTestiName(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                  <input
                    placeholder="Role"
                    value={testiRole}
                    onChange={(e) => setTestiRole(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                  <input
                    placeholder="Company"
                    value={testiCompany}
                    onChange={(e) => setTestiCompany(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  placeholder="Quote *"
                  value={testiQuote}
                  onChange={(e) => setTestiQuote(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                />
                <div className="flex flex-wrap items-center gap-5 text-xs">
                  <label className="flex items-center gap-2">
                    <span>Rating:</span>
                    <select
                      value={testiRating}
                      onChange={(e) => setTestiRating(Number(e.target.value))}
                      className="rounded-lg border border-white/15 bg-[#0D0F16] px-2 py-1"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} Stars
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={testiVerified}
                      onChange={(e) => setTestiVerified(e.target.checked)}
                    />
                    <span>Verified Client</span>
                  </label>
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#08090D] cursor-pointer"
                >
                  Add Testimonial
                </button>
              </form>

              <div className="space-y-3">
                {data.testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-4 rounded-2xl glass-panel p-4"
                  >
                    <div>
                      <div className="font-semibold">
                        {t.name} {t.company ? `· ${t.company}` : ''}
                      </div>
                      <div className="text-xs text-[#A5A9B7] line-clamp-1">"{t.quote.en}"</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateTestimonial(t.id, {
                            status: t.status === 'published' ? 'draft' : 'published',
                          })
                        }
                        className="rounded-lg border border-white/15 px-3 py-1.5 text-xs cursor-pointer"
                      >
                        {t.status}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete testimonial from ${t.name}?`))
                            deleteTestimonial(t.id);
                        }}
                        className="rounded-lg border border-rose-400/30 p-1.5 text-rose-300 cursor-pointer"
                        aria-label={`Delete ${t.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TEAM */}
          {activeTab === 'team' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.team.map((member) => (
                <div key={member.id} className="rounded-2xl glass-panel p-6 space-y-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={member.portrait}
                      alt={member.name}
                      className="h-14 w-14 rounded-2xl object-cover object-top"
                    />
                    <div>
                      <h3 className="font-bold text-lg">{member.name}</h3>
                      <p className="text-xs text-[#A99BFF]">{member.role.en}</p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[#737989] mb-1">Role (EN)</label>
                    <input
                      value={member.role.en}
                      onChange={(e) =>
                        updateTeamMember(member.id, {
                          role: { ...member.role, en: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#737989] mb-1">Bio (EN)</label>
                    <textarea
                      rows={3}
                      value={member.bio.en}
                      onChange={(e) =>
                        updateTeamMember(member.id, {
                          bio: { ...member.bio, en: e.target.value },
                        })
                      }
                      className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SKILLS */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!skillGroupTitle.trim()) return;
                  addSkillGroup({
                    title: { en: skillGroupTitle.trim(), id: skillGroupTitle.trim() },
                    description: { en: skillGroupDesc.trim(), id: skillGroupDesc.trim() },
                    icon: 'Code2',
                    order: data.skillGroups.length + 1,
                    skills: skillItemsCsv
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((name) => ({ name, showInHero: true })),
                  });
                  setSkillGroupTitle('');
                  setSkillGroupDesc('');
                  setSkillItemsCsv('');
                }}
                className="rounded-2xl glass-panel p-6 space-y-4"
              >
                <h2 className="text-lg font-bold">Add Skill Group</h2>
                <input
                  placeholder="Group Title *"
                  required
                  value={skillGroupTitle}
                  onChange={(e) => setSkillGroupTitle(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                />
                <input
                  placeholder="Description"
                  value={skillGroupDesc}
                  onChange={(e) => setSkillGroupDesc(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                />
                <input
                  placeholder="Skills (comma-separated, e.g. React, TypeScript, Tailwind)"
                  value={skillItemsCsv}
                  onChange={(e) => setSkillItemsCsv(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#08090D] cursor-pointer"
                >
                  Add Skill Group
                </button>
              </form>

              <div className="space-y-3">
                {data.skillGroups.map((sg) => (
                  <div
                    key={sg.id}
                    className="flex items-center justify-between gap-4 rounded-2xl glass-panel p-4"
                  >
                    <div>
                      <div className="font-semibold">{sg.title.en}</div>
                      <div className="text-xs text-[#737989]">
                        {sg.skills.map((s) => s.name).join(', ')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete skill group "${sg.title.en}"?`))
                          deleteSkillGroup(sg.id);
                      }}
                      className="rounded-lg border border-rose-400/30 p-1.5 text-rose-300 cursor-pointer"
                      aria-label={`Delete ${sg.title.en}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SITE SETTINGS */}
          {activeTab === 'settings' && (
            <div className="rounded-2xl glass-panel p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Site Settings</h2>
                {settingsSaved && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#55D6A3]">
                    <CheckCircle2 className="h-4 w-4" /> Saved
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#737989] mb-1">Brand Name</label>
                  <input
                    value={data.settings.brandName}
                    onChange={(e) => {
                      updateSettings({ brandName: e.target.value });
                      setSettingsSaved(true);
                    }}
                    className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#737989] mb-1">Contact Email</label>
                  <input
                    value={data.settings.email}
                    onChange={(e) => {
                      updateSettings({ email: e.target.value });
                      setSettingsSaved(true);
                    }}
                    className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#737989] mb-1">Phone / WhatsApp</label>
                  <input
                    value={data.settings.phone}
                    onChange={(e) => {
                      updateSettings({ phone: e.target.value });
                      setSettingsSaved(true);
                    }}
                    className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#737989] mb-1">Location (EN)</label>
                  <input
                    value={data.settings.location.en}
                    onChange={(e) => {
                      updateSettings({
                        location: { ...data.settings.location, en: e.target.value },
                      });
                      setSettingsSaved(true);
                    }}
                    className="w-full rounded-xl border border-white/15 bg-[#0D0F16] px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-center gap-3 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={data.settings.availabilityStatus}
                  onChange={(e) => {
                    updateSettings({ availabilityStatus: e.target.checked });
                    setSettingsSaved(true);
                  }}
                />
                <span className="text-sm">Available for new projects (green pulse badge)</span>
              </label>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
