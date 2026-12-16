'use client';

// The CMS editor edits free-form JSON whose shape is defined by the Zod
// schemas in src/lib/validations.ts on the server side.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef, useMemo } from 'react';
import { Save, Image as ImageIcon, Video, Loader2, LogOut, Plus, Trash2, LayoutDashboard, Home, FileText, Settings, ChevronDown, ChevronRight, FolderOpen, X, Calendar, Clock, MapPin, Video as VideoIcon, Globe, Eye, Edit2, TrendingUp, BarChart3, Monitor, Tablet, Smartphone, Activity, Search } from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';
import RichTextEditor from '@/components/admin/RichTextEditor';

// Friendly labels for the CMS section tabs shown in the sidebar.
const SECTION_LABELS: Record<string, string> = {
  dashboard: 'Dashboard Overview',
  media: 'Media Library',
  site: 'Site Identity',
  nav: 'Navigation Menu',
  hero: 'Hero Section',
  mission: 'Mission Statement',
  about: 'About Preview',
  aboutPage: 'About Page',
  exploration: 'Asset Portfolio',
  assetsPage: 'Assets Page',
  strategy: 'Projects Section',
  projectsPage: 'Projects Page',
  board: 'Board Preview',
  boardPage: 'Board Page',
  foreword: 'Foreword Preview',
  forewordPage: 'Foreword Page',
  footer: 'Footer & Contact',
};

const MENU_GROUPS = [
  {
    title: 'Home Page',
    icon: Home,
    items: ['hero', 'mission', 'about', 'exploration', 'strategy', 'board', 'foreword'],
  },
  {
    title: 'Sub Pages',
    icon: FileText,
    items: ['aboutPage', 'assetsPage', 'projectsPage', 'boardPage', 'forewordPage'],
  },
  {
    title: 'Global Settings',
    icon: Settings,
    items: ['site', 'nav', 'footer'],
  }
];

// Default shape for newly added items in known list fields (fallback when
// the list is empty — non-empty lists clone the union of their own fields).
const ARRAY_ITEM_TEMPLATES: Record<string, Record<string, string>> = {
  cards: { id: '', title: '', description: '', icon: 'chart' },
  stats: { id: '', label: '', value: '' },
  blocks: { id: '', number: '', name: '', status: '', description: '', details: '' },
  members: { id: '', name: '', title: '', description: '', image: '' },
  directors: { id: '', name: '', title: '', description: '', image: '' },
  commissioners: { id: '', name: '', title: '', description: '', image: '' },
  participation: { name: '', percentage: '' },
  links: { id: '', label: '', href: '/' },
  legalLinks: { id: '', label: '', href: '/' },
  announcements: { id: '', type: '', title: '', date: '', time: '', location: '', description: '', documentUrl: '', documentLabel: '', meetingType: 'offline', zoomLink: '', mapsLink: '' },
};

// Fields hidden from the editor entirely — internal or unused by the public site.
const HIDDEN_KEYS = new Set(['id']);
const HIDDEN_PATHS = new Set([
  'hero.video',      // hero video is managed via the uploaded file, not edited here
  'about.image',     // About Preview does not render an image
  'site.maintenance', // toggled from the Dashboard switch instead
  'site.visible',
  // `visible` is only honored by homepage sections, footer and investor page —
  // hide it on sub-pages where toggling would do nothing.
  'aboutPage.visible',
  'assetsPage.visible',
  'boardPage.visible',
  'forewordPage.visible',
]);

// Fields rendered as a strict dropdown — only these values are valid.
const SELECT_OPTIONS: Record<string, string[]> = {
  type: ['RUPS', 'RUPSLB', 'UNDANGAN RUPS', 'PENGUMUMAN RUPS', 'HASIL RUPS', 'PUBLIC EXPOSE', 'LAINNYA'],
  color: ['green', 'blue', 'amber', 'red', 'purple', 'cyan', 'gray'],
};

// Fields rendered as a text input with a dropdown of known-good suggestions
// (datalist — still allows typing a new value).
const DATALIST_OPTIONS: Record<string, string[]> = {
  icon: ['chart', 'building', 'globe', 'shield', 'users'],
  status: [
    'CENTRAL JAKARTA',
    'SOUTH JAKARTA',
    'NORTH JAKARTA',
    'GREATER JAKARTA',
    'MAKASSAR',
    'SHM',
    'SHGB',
    'ACTIVE ASSET',
    'IN DEVELOPMENT',
    'LANDBANK',
  ],
};

// Keys that store HTML and are rendered through <RichText> on the public site.
// Keep this list in sync with RichText usage — other long strings fall back to
// a plain textarea so HTML never leaks into a plain-text render context.
const RICH_TEXT_KEYS = new Set(['description', 'text', 'paragraphs', 'subtitle', 'contact', 'content', 'body', 'emptyText', 'imageText', 'overlayText', 'copyright']);

// Scalar list keys whose items get the rich-text editor.
const RICHTEXT_SCALAR_LISTS = new Set(['highlights', 'paragraphs']);

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

// Converts stored milestone dates to the <input type="month"> format.
// "March 1990" → "1990-03"; unparseable legacy values (e.g. "2002") return ''
// so the picker shows empty but the stored value is untouched until edited.
function toMonthValue(v: string): string {
  // "1990-03" or a full "1990-03-15" date → keep just the month part.
  const ym = /^(\d{4}-\d{2})(-\d{2})?$/.exec(v.trim());
  if (ym) return ym[1];
  const m = /^([A-Za-z]+)\s+(\d{4})$/.exec(v.trim());
  if (m) {
    const idx = MONTH_NAMES.findIndex((n) => n.toLowerCase().startsWith(m[1].toLowerCase().slice(0, 3)));
    if (idx >= 0) return `${m[2]}-${String(idx + 1).padStart(2, '0')}`;
  }
  return '';
}

type FieldPath = (string | number)[];

type FieldContext = {
  updateField: (path: FieldPath, value: any) => void;
  handleUpload: (e: React.ChangeEvent<HTMLInputElement>, path: FieldPath) => void;
  addListItem: (path: FieldPath) => void;
  removeListItem: (path: FieldPath) => void;
  openMediaSelector?: (path: FieldPath, isVideo: boolean) => void;
  openEditItem?: (path: FieldPath) => void;
  generatePdf?: (itemPath: FieldPath) => void;
  generatingPath: string | null;
  expandedKeys: Set<string>;
  toggleItem: (pathKey: string) => void;
  uploadingPath: string | null;
};

const FIELD_LABEL_OVERRIDES: Record<string, string> = {
  heroImage: 'Cover Image',
  linkLabel: 'Deck Button Label',
  mapsLink: 'Google Maps Link',
  milestones: 'Projects',
};

const prettyLabel = (key: string) =>
  FIELD_LABEL_OVERRIDES[key] ||
  key
    .replace(/([A-Z])/g, ' $1')
    .replace(/(\d+)/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();

const getAtPath = (root: any, path: FieldPath): any =>
  path.reduce((acc, key) => acc?.[key], root);

const setAtPath = (root: any, path: FieldPath, value: any): any => {
  if (path.length === 0) return value;
  const [head, ...rest] = path;
  if (Array.isArray(root)) {
    const index = Number(head);
    const copy = [...root];
    copy[index] = setAtPath(root[index], rest, value);
    return copy;
  }
  return { ...root, [head]: setAtPath(root?.[head], rest, value) };
};

const makeId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 10000)}`;

// Smooth SVG path (Catmull-Rom → cubic Bezier) for charts.
const smoothPath = (values: number[], w: number, h: number, pad = 4): string => {
  if (values.length === 0) return '';
  const max = Math.max(...values, 1);
  const pts = values.map((v, i) => [
    pad + (i * (w - pad * 2)) / Math.max(values.length - 1, 1),
    h - pad - (v / max) * (h - pad * 2),
  ]);
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, pts.length - 1)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
};

// Friendly page names for analytics display.
const PATH_LABELS: Record<string, string> = {
  '/': 'Home',
  '/about': 'About Us',
  '/assets': 'Our Assets',
  '/projects': 'Our Projects',
  '/board': 'Board & Governance',
  '/foreword': 'Foreword',
  '/#contact': 'Contact',
};

const pathLabel = (p: string) => PATH_LABELS[p] ?? p;

const timeAgo = (iso: string): string => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
};

// Builds an empty item shaped like an existing list entry.
const createTemplateFrom = (sample: any): any => {
  if (sample === null || sample === undefined) return '';
  if (typeof sample === 'string') return '';
  if (typeof sample === 'boolean') return sample;
  if (Array.isArray(sample)) return [];
  if (typeof sample === 'object') {
    const out: any = {};
    Object.entries(sample).forEach(([k, v]) => {
      out[k] = k === 'id' ? '' : createTemplateFrom(v);
    });
    return out;
  }
  return sample;
};

// Short recognizable title for a list item header (name, title, year…).
const getItemTitle = (item: any): string => {
  if (typeof item === 'string') return item.length > 40 ? `${item.slice(0, 40)}…` : item;
  const label = item?.name || item?.title || item?.label || item?.year || item?.date || item?.href;
  if (typeof label === 'string' && label) {
    // Milestone-style dates ("1990-03", "1990-03-15") read nicer as "March 1990".
    const ym = /^(\d{4})-(\d{2})(-\d{2})?$/.exec(label.trim());
    const pretty = ym ? `${MONTH_NAMES[Number(ym[2]) - 1]} ${ym[1]}` : label;
    return pretty.length > 40 ? `${pretty.slice(0, 40)}…` : pretty;
  }
  return '';
};

// Map CMS section names to actual page routes
const SECTION_TO_ROUTE: Record<string, string> = {
  aboutPage: 'about',
  assetsPage: 'assets',
  boardPage: 'board',
  forewordPage: 'foreword',
  investorPage: 'investor',
};

// Route to show in the live preview iframe for a given CMS section.
const getRouteForTab = (tab: string): string => SECTION_TO_ROUTE[tab] ?? '';

// (Table columns removed — list items are edited through the modal editor.)

// Extra fields added to new items even when existing rows lack them (keyed by full path).
const EXTRA_ITEM_FIELDS: Record<string, Record<string, string>> = {
  'assetsPage.blocks': { color: 'gray' },  // applied to each item of the list
  'footer.form': { recipientEmail: 'info@summafund.co.id' },  // applied to the object itself
};

// Inject known-but-missing fields (e.g. color on old rows) into a displayed item copy.
const withExtras = (item: any, parentPath: string): any => {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return item;
  const extras = EXTRA_ITEM_FIELDS[parentPath];
  if (!extras) return item;
  const view = { ...item };
  for (const [k, v] of Object.entries(extras)) {
    if (!(k in view)) view[k] = v;
  }
  return view;
};

// Blank template holding every field seen in the list (union of keys).
const unionTemplate = (items: any[]): any => {
  const out: any = {};
  items.forEach((item) => {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      Object.entries(item).forEach(([k, v]) => {
        if (k === 'id' || !(k in out)) out[k] = v === null ? '' : createTemplateFrom(v);
      });
    }
  });
  return Object.keys(out).length ? out : null;
};

export default function AdminDashboard() {
  const { data: session } = useSession();
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [message, setMessage] = useState('');
  const [messageOk, setMessageOk] = useState(true);

  // Item editor modal + collapsible rows + upload-in-progress tracking
  const [editItem, setEditItem] = useState<FieldPath | null>(null);
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set());
  const [uploadingPath, setUploadingPath] = useState<string | null>(null);
  const [generatingPath, setGeneratingPath] = useState<string | null>(null);
  const [saveAlert, setSaveAlert] = useState<{ path: string; message: string }[] | null>(null);
  const [confirmModal, setConfirmModal] = useState<{ title: string; message: string; action: () => void; danger?: boolean } | null>(null);

  const askConfirm = (title: string, message: string, action: () => void, danger = true) =>
    setConfirmModal({ title, message, action, danger });

  const notify = (text: string, ok = true) => {
    setMessage(text);
    setMessageOk(ok);
    setTimeout(() => setMessage(''), 4000);
  };

  const toggleItem = (pathKey: string) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(pathKey)) next.delete(pathKey); else next.add(pathKey);
      return next;
    });
  };
  
  // Media selector state
  const [mediaSelectorState, setMediaSelectorState] = useState<{ isOpen: boolean; path: FieldPath | null; isVideo: boolean }>({ isOpen: false, path: null, isVideo: false });
  const [mediaFiles, setMediaFiles] = useState<{ name: string; url: string; type: string; createdAt: number }[]>([]);
  const [loadingMedia, setLoadingMedia] = useState(false);


  // Analytics state
  const [stats, setStats] = useState<{
    totalViews: number;
    viewsToday: number;
    views7d: number;
    onlineNow: number;
    uniqueVisitorsToday: number;
    topPages: { path: string; views: number }[];
    recentViews: { path: string; createdAt: string }[];
    dailyCounts: { date: string; count: number }[];
  } | null>(null);

  // Live preview state
  const [livePreview, setLivePreview] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [iframeVersion, setIframeVersion] = useState(0);
  const draftTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Measure the preview pane so the iframe can be rendered at the device's true
  // resolution and CSS-scaled down to fit — media queries behave exactly like
  // a real 1920px desktop / 768px tablet / 390px phone.
  const previewPaneRef = useRef<HTMLDivElement>(null);
  const [previewPaneSize, setPreviewPaneSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    if (!livePreview) return;
    const el = previewPaneRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() =>
      setPreviewPaneSize({ w: el.clientWidth, h: el.clientHeight })
    );
    ro.observe(el);
    setPreviewPaneSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, [livePreview]);

  const PREVIEW_DEVICES = {
    desktop: { w: 1920, h: 1080 },
    tablet: { w: 768, h: 1024 },
    mobile: { w: 390, h: 844 },
  } as const;

  const previewDev = PREVIEW_DEVICES[previewDevice];
  const previewScale =
    previewPaneSize.w > 0 && previewPaneSize.h > 0
      ? Math.min(previewPaneSize.w / previewDev.w, previewPaneSize.h / previewDev.h)
      : 1;

  // Flip site-wide maintenance mode and persist immediately.
  const toggleMaintenance = async () => {
    const next: any = {
      ...(data as any),
      site: { ...((data as any)?.site || {}), maintenance: !(data as any)?.site?.maintenance },
    };
    setData(next);
    try {
      const res = await fetch('/api/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      });
      notify(
        res.ok
          ? `Maintenance mode ${next.site.maintenance ? 'ENABLED — visitors see Under Construction' : 'disabled'}`
          : 'Failed to update maintenance mode',
        res.ok
      );
    } catch {
      notify('Failed to update maintenance mode', false);
    }
  };

  // Push editor state to the draft table and refresh the preview iframe.
  useEffect(() => {
    if (!livePreview || !data || activeTab === 'dashboard') return;
    if (draftTimer.current) clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(async () => {
      try {
        await fetch('/api/draft', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data }),
        });
        setIframeVersion((v) => v + 1);
      } catch {}
    }, 800);
    return () => {
      if (draftTimer.current) clearTimeout(draftTimer.current);
    };
  }, [data, livePreview, activeTab]);

  const toggleLivePreview = async () => {
    if (livePreview) {
      await fetch('/api/draft', { method: 'DELETE' }).catch(() => {});
      setLivePreview(false);
    } else {
      await fetch('/api/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data }),
      }).catch(() => {});
      setLivePreview(true);
    }
  };

  useEffect(() => {
    if (activeTab !== 'dashboard') return;
    let cancelled = false;
    const load = () =>
      fetch('/api/analytics')
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => { if (!cancelled && j) setStats(j); })
        .catch(() => {});
    load();
    const interval = setInterval(load, 15000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [activeTab]);

  const fetchMedia = async () => {
    setLoadingMedia(true);
    try {
      const res = await fetch('/api/upload');
      const json = await res.json();
      setMediaFiles(json.files || []);
    } catch (e) {
      console.error(e);
    }
    setLoadingMedia(false);
  };

  const openMediaSelector = (path: FieldPath, isVideo: boolean) => {
    setMediaSelectorState({ isOpen: true, path, isVideo });
    fetchMedia();
  };

  const selectMedia = (url: string) => {
    if (mediaSelectorState.path) {
      updateField(mediaSelectorState.path, url);
    }
    setMediaSelectorState({ isOpen: false, path: null, isVideo: false });
  };

  // Media library helpers
  useEffect(() => {
    if (activeTab === 'media') fetchMedia();
  }, [activeTab]);

  const deleteMedia = (name: string) => {
    askConfirm('Delete File', `Delete "${name}"? This cannot be undone.`, async () => {
      try {
        const res = await fetch('/api/upload', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name }),
        });
        notify(res.ok ? `Deleted ${name}` : `Failed to delete ${name}`, res.ok);
      } catch {
        notify(`Failed to delete ${name}`, false);
      } finally {
        fetchMedia();
      }
    });
  };

  const handleLibraryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    setUploadingPath('__library__');
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        notify(`Uploaded ${file.name}`);
      } else {
        notify(json.error || `Upload failed (${res.status})`, false);
      }
    } catch {
      notify('Upload failed. Check your connection.', false);
    } finally {
      setUploadingPath(null);
      e.target.value = '';
      fetchMedia();
    }
  };
  
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    'Home Page': true,
    'Sub Pages': true,
    'Global Settings': true,
  });

  const toggleGroup = (title: string) => {
    setOpenGroups(prev => ({ ...prev, [title]: !prev[title] }));
  };

  useEffect(() => {
    fetch('/api/content')
      .then(res => res.json())
      .then(json => {
        setData(json);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        notify('Changes saved successfully!');
        if (livePreview) {
          await fetch('/api/draft', { method: 'DELETE' }).catch(() => {});
          setIframeVersion((v) => v + 1);
        }
      } else {
        const json = await res.json().catch(() => ({}));
        if (res.status === 400 && Array.isArray(json.issues) && json.issues.length > 0) {
          setSaveAlert(json.issues.slice(0, 10));
        } else {
          notify(json.error || 'Failed to save changes.', false);
        }
      }
    } catch (err) {
      notify('Error saving changes.', false);
    }
    setSaving(false);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, path: FieldPath) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    const pathKey = path.join('.');

    setUploadingPath(pathKey);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setData(prev => setAtPath(prev, path, json.url));
        notify(`Uploaded ${file.name}`);
      } else {
        notify(json.error || `Upload failed (${res.status})`, false);
      }
    } catch (err) {
      notify('Upload failed. Check your connection.', false);
    } finally {
      setUploadingPath(null);
      e.target.value = '';
    }
  };

  const updateField = (path: FieldPath, value: any) => {
    setData(prev => setAtPath(prev, path, value));
  };

  // Generate the invitation PDF server-side from an announcement's data and
  // fill its documentUrl — no manual file handling needed.
  const generatePdf = async (itemPath: FieldPath) => {
    const item = getAtPath(data, itemPath);
    const pk = itemPath.join('.');
    setGeneratingPath(pk);
    try {
      const res = await fetch('/api/announcement-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ announcement: item }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.url) {
        setData(prev => setAtPath(prev, [...itemPath, 'documentUrl'], json.url));
        notify('Invitation PDF generated — click Save Changes to publish the link.');
      } else {
        notify(json.error || 'PDF generation failed', false);
      }
    } catch {
      notify('PDF generation failed. Check your connection.', false);
    } finally {
      setGeneratingPath(null);
    }
  };

  const addListItem = (path: FieldPath) => {
    const existing = getAtPath(data, path);
    const newIndex = Array.isArray(existing) ? existing.length : 0;
    setData(prev => {
      const parent = getAtPath(prev, path);
      if (!Array.isArray(parent)) return prev;

      const key = String(path[path.length - 1]);
      let template: any;

      // Clone the union of fields from existing items first — new entries get
      // exactly the fields the list already uses (e.g. description, image).
      const cloned = unionTemplate(parent);
      if (cloned) {
        template = cloned;
      } else if (key === 'milestones') {
        template = path.includes('strategy')
          ? { id: makeId(key), year: '', subtitle: '', title: '', description: '' }
          : { id: makeId(key), date: '', text: '' };
      } else if (ARRAY_ITEM_TEMPLATES[key]) {
        template = { ...ARRAY_ITEM_TEMPLATES[key] };
      } else {
        template = '';
      }

      const extras = EXTRA_ITEM_FIELDS[path.join('.')];
      if (extras && template && typeof template === 'object' && !Array.isArray(template)) {
        for (const [k, v] of Object.entries(extras)) {
          if (!(k in template)) template[k] = v;
        }
      }

      if (template && typeof template === 'object' && !Array.isArray(template) && 'id' in template) {
        template.id = makeId(key);
      }

      return setAtPath(prev, path, [...parent, template]);
    });
    // Open the new item in the editor modal so it can be filled in right away
    // (object items only — scalar lists edit inline).
    const key = String(path[path.length - 1]);
    const makesObject =
      (Array.isArray(existing) && existing.some((it) => it && typeof it === 'object')) ||
      (!existing?.length && (key === 'milestones' || !!ARRAY_ITEM_TEMPLATES[key]));
    if (makesObject) setEditItem([...path, newIndex]);
  };

  const removeListItem = (path: FieldPath) => {
    askConfirm('Remove Item', 'Remove this item? Click "Save Changes" afterwards to persist the removal.', () => {
      setData(prev => {
        const parentPath = path.slice(0, -1);
        const index = Number(path[path.length - 1]);
        const parent = getAtPath(prev, parentPath);
        if (!Array.isArray(parent)) return prev;
        return setAtPath(prev, parentPath, parent.filter((_: any, i: number) => i !== index));
      });
    });
  };

  const query = searchQuery.trim().toLowerCase();

  // Index every scalar CMS field so search can jump straight to it.
  // Must run unconditionally before the `loading` early return (Rules of Hooks).
  const searchResults = useMemo(() => {
    if (!query || !data) return [] as { path: FieldPath; section: string; label: string; preview: string }[];
    const out: { path: FieldPath; section: string; label: string; preview: string }[] = [];
    const walk = (value: any, path: FieldPath) => {
      const lastKey = path[path.length - 1];
      if (lastKey === 'id') return;
      if (value === null || typeof value !== 'object') {
        const label = prettyLabel(String(lastKey));
        const str = value === null ? '' : String(value);
        if (label.toLowerCase().includes(query) || str.toLowerCase().includes(query)) {
          out.push({ path, section: String(path[0]), label, preview: str.slice(0, 60) });
        }
        return;
      }
      if (Array.isArray(value)) value.forEach((item, i) => walk(item, [...path, i]));
      else if (value instanceof Object) Object.entries(value).forEach(([k, v]) => walk(v, [...path, k]));
    };
    Object.entries(data).forEach(([k, v]) => walk(v, [k]));
    return out.slice(0, 12);
  }, [query, data]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#E9EDF6] text-gray-900"><Loader2 className="animate-spin w-8 h-8 text-primary" /></div>;
  }

  const ctx: FieldContext = { updateField, handleUpload, addListItem, removeListItem, openMediaSelector, openEditItem: setEditItem, generatePdf, generatingPath, expandedKeys, toggleItem, uploadingPath };
  const emailInitial = (session?.user?.email?.[0] || 'A').toUpperCase();

  const jumpToField = (result: { path: FieldPath; section: string }, isError = false) => {
    setActiveTab(result.section);
    setSearchQuery('');
    // Expand the collapsible row containing the field (e.g. members.2.title).
    if (result.path.length >= 3 && typeof result.path[2] === 'number') {
      const rowKey = result.path.slice(0, 3).join('.');
      setExpandedKeys((prev) => new Set(prev).add(rowKey));
    }
    // Wait for the section to render, then scroll + flash the target field.
    setTimeout(() => {
      const el = document.querySelector(`[data-field="${CSS.escape(result.path.join('.'))}"]`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('ring-2', isError ? 'ring-red-500' : 'ring-primary', 'rounded-xl');
        setTimeout(() => el.classList.remove('ring-2', 'ring-primary', 'ring-red-500', 'rounded-xl'), 3000);
      }
    }, 150);
  };

  // Jump to a dotted issue path like "exploration.blocks.3.name".
  const jumpToIssuePath = (pathStr: string) => {
    const parts = pathStr.split('.').map((p) => (/^\d+$/.test(p) ? Number(p) : p)) as FieldPath;
    setSaveAlert(null);
    jumpToField({ path: parts, section: String(parts[0]) }, true);
  };

  return (
    <div className="min-h-screen bg-[#E9EDF6] text-gray-900 flex flex-col md:flex-row md:p-4 md:gap-4">
      {/* Sidebar */}
      <div className="w-full md:w-64 md:shrink-0 bg-white md:rounded-[1.75rem] shadow-sm p-5 flex flex-col gap-1 overflow-y-auto md:h-[calc(100vh-2rem)] md:sticky md:top-4">
        <div className="mb-6 px-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-orange-600 flex items-center justify-center shadow-lg shadow-primary/30">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <div>
              <h1 className="font-bold text-lg text-gray-900 leading-tight">PT Summa Investment Fund</h1>
              <p className="text-[11px] text-gray-400">Content Management</p>
            </div>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex items-center gap-3 text-left px-4 py-3 rounded-2xl font-medium transition-all ${activeTab === 'dashboard' ? 'bg-[#1B2559] text-white shadow-lg shadow-[#1B2559]/25' : 'hover:bg-gray-100 text-gray-500'}`}
        >
          <LayoutDashboard className="w-5 h-5" />
          Dashboard
        </button>

        <button
          onClick={() => setActiveTab('media')}
          className={`flex items-center gap-3 text-left px-4 py-3 rounded-2xl font-medium transition-all ${activeTab === 'media' ? 'bg-[#1B2559] text-white shadow-lg shadow-[#1B2559]/25' : 'hover:bg-gray-100 text-gray-500'}`}
        >
          <FolderOpen className="w-5 h-5" />
          Media Library
        </button>

        <div className="h-px bg-gray-100 my-3"></div>

        {MENU_GROUPS.map((group) => {
          const Icon = group.icon;
          const isOpen = query ? true : openGroups[group.title];
          const items = query
            ? group.items.filter((t) => (SECTION_LABELS[t] || prettyLabel(t)).toLowerCase().includes(query))
            : group.items;
          if (query && items.length === 0) return null;
          return (
            <div key={group.title} className="flex flex-col">
              <button
                onClick={() => toggleGroup(group.title)}
                className="flex items-center justify-between w-full px-4 py-2 text-[11px] font-bold text-gray-400 hover:text-gray-600 transition-colors uppercase tracking-wider"
              >
                <div className="flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5" />
                  {group.title}
                </div>
                {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>

              {isOpen && (
                <div className="flex flex-col gap-0.5 mt-1 mb-3">
                  {items.map((tab) => (
                    (tab === 'projectsPage' ? data?.strategy !== undefined : data?.[tab] !== undefined) ? (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex items-center gap-3 text-left pl-4 pr-4 py-2.5 rounded-2xl text-sm font-medium transition-all ${activeTab === tab ? 'bg-[#1B2559] text-white shadow-lg shadow-[#1B2559]/25' : 'hover:bg-gray-100 text-gray-500'}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${activeTab === tab ? 'bg-white' : 'bg-gray-300'}`} />
                        {SECTION_LABELS[tab] || prettyLabel(tab)}
                      </button>
                    ) : null
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* 🔒 SECURITY: Explicit sign-out to invalidate session */}
        <div className="mt-auto pt-4 border-t border-gray-100">
          <button
            onClick={() => askConfirm('Sign Out', 'Are you sure you want to sign out?', () => signOut({ callbackUrl: '/admin/login' }), false)}
            className="w-full flex items-center gap-3 text-left px-4 py-3 rounded-2xl font-medium text-red-400 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 md:p-2 h-screen overflow-y-auto">
        <div className={`${livePreview ? 'max-w-none' : 'max-w-5xl'} mx-auto`}>
          {/* Top bar */}
          <div className="flex items-center gap-4 mb-6 bg-white rounded-2xl px-4 py-2.5 shadow-sm">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchResults.length > 0) jumpToField(searchResults[0]);
                  if (e.key === 'Escape') setSearchQuery('');
                }}
                placeholder="Search fields…"
                className="w-full bg-gray-100 rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-[#1B2559]/15 transition-all"
              />
              {query && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-40 max-h-80 overflow-y-auto">
                  {searchResults.length === 0 ? (
                    <p className="px-4 py-3 text-xs text-gray-400">No matching fields</p>
                  ) : (
                    searchResults.map((r, i) => (
                      <button
                        key={i}
                        onMouseDown={(e) => { e.preventDefault(); jumpToField(r); }}
                        className="w-full text-left px-4 py-2.5 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-gray-800 truncate">{r.label}</span>
                          <span className="text-[10px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full shrink-0">
                            {SECTION_LABELS[r.section] || prettyLabel(r.section)}
                          </span>
                        </div>
                        {r.preview && <p className="text-[11px] text-gray-400 truncate mt-0.5">{r.preview}</p>}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center gap-3 ml-auto">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-orange-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-primary/25">
                  {emailInitial}
                </div>
                <div className="hidden md:block">
                  <p className="text-xs font-semibold text-gray-900 leading-tight">Admin</p>
                  <p className="text-[11px] text-gray-400 leading-tight max-w-[160px] truncate">{session?.user?.email || ''}</p>
                </div>
              </div>
              <button
                onClick={() => askConfirm('Sign Out', 'Are you sure you want to sign out?', () => signOut({ callbackUrl: '/admin/login' }), false)}
                title="Sign out"
                className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-red-50 hover:text-red-500 flex items-center justify-center text-gray-500 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">{SECTION_LABELS[activeTab] || prettyLabel(activeTab)}</h2>
              <p className="text-sm text-gray-500 mt-1">Edit and manage your website content</p>
            </div>
            <div className="flex items-center gap-4">
              {message && (
                <div className={`flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full border ${messageOk ? 'text-green-600 bg-green-50 border-green-200' : 'text-red-600 bg-red-50 border-red-200'}`}>
                  {messageOk ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                  {message}
                </div>
              )}
              {!['dashboard', 'media'].includes(activeTab) && (
                <>
                  <button
                    onClick={toggleLivePreview}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium transition-colors ${
                      livePreview
                        ? 'bg-primary text-white shadow-lg shadow-primary/25'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    <Globe className="w-4 h-4" />
                    {livePreview ? 'Exit Live Edit' : 'Live Edit'}
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 bg-gradient-to-r from-primary to-orange-600 hover:from-orange-600 hover:to-primary text-white px-6 py-3 rounded-xl font-medium transition-all shadow-lg shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Changes
                  </button>
                </>
              )}
            </div>
          </div>

          {activeTab === 'dashboard' ? (
            <div className="space-y-5">
              {/* Maintenance mode switch */}
              <div className="bg-white rounded-3xl shadow-sm p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${(data as any)?.site?.maintenance ? 'bg-amber-100 text-amber-600' : 'bg-gray-100 text-gray-400'}`}>
                    <Settings className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">Maintenance Mode</h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {(data as any)?.site?.maintenance
                        ? 'ON — visitors see the Under Construction page'
                        : 'Off — website is live for visitors'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={toggleMaintenance}
                  className={`relative w-14 h-8 rounded-full transition-colors shrink-0 ${(data as any)?.site?.maintenance ? 'bg-amber-500' : 'bg-gray-200'}`}
                  title="Toggle maintenance mode"
                >
                  <span className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-all ${(data as any)?.site?.maintenance ? 'left-7' : 'left-1'}`} />
                </button>
              </div>

              {/* Pastel stat cards with sparklines */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {(
                  [
                    { label: 'Online Now', value: stats?.onlineNow, sub: 'active in last 5 min', bg: 'bg-[#DFF3E6]', icon: Activity },
                    { label: 'Views Today', value: stats?.viewsToday, sub: `${stats?.uniqueVisitorsToday ?? '—'} unique visitors`, bg: 'bg-[#E4E3FF]', icon: Eye },
                    { label: 'Last 7 Days', value: stats?.views7d, sub: 'pageviews', bg: 'bg-[#FFE7CE]', icon: TrendingUp },
                    { label: 'All Time', value: stats?.totalViews, sub: 'total pageviews', bg: 'bg-[#DDEBFF]', icon: BarChart3 },
                  ] as const
                ).map((c) => (
                  <div key={c.label} className={`${c.bg} rounded-3xl p-5 flex flex-col`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-gray-600">{c.label}</span>
                      <c.icon className="w-4 h-4 text-gray-500" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900 mb-1">{c.value ?? '—'}</p>
                    <p className="text-[11px] text-gray-500 mb-3">{c.sub}</p>
                    <svg viewBox="0 0 120 32" preserveAspectRatio="none" className="w-full h-8 mt-auto">
                      <path
                        d={smoothPath((stats?.dailyCounts ?? []).map((d) => d.count), 120, 32)}
                        fill="none"
                        stroke="#2B3674"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Big area chart */}
                <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm p-6">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-bold text-gray-900">Weekly Traffic</h3>
                    <span className="text-[11px] font-medium text-gray-400 bg-gray-100 px-3 py-1 rounded-full">This Week</span>
                  </div>
                  <p className="text-xs text-gray-400 mb-4">pageviews per day · refreshes every 15s</p>
                  {stats ? (
                    <>
                      <svg viewBox="0 0 640 200" preserveAspectRatio="none" className="w-full h-48">
                        <defs>
                          <linearGradient id="trafficFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#5B4DFF" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="#5B4DFF" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path
                          d={`${smoothPath(stats.dailyCounts.map((d) => d.count), 640, 200)} L636,200 L4,200 Z`}
                          fill="url(#trafficFill)"
                        />
                        <path
                          d={smoothPath(stats.dailyCounts.map((d) => d.count), 640, 200)}
                          fill="none"
                          stroke="#5B4DFF"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="flex justify-between mt-2 px-1">
                        {stats.dailyCounts.map((d) => (
                          <span key={d.date} className="text-[11px] text-gray-400">
                            {new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' })}
                          </span>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="h-48 flex items-center justify-center text-gray-400">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  )}
                </div>

                {/* Recent activity */}
                <div className="bg-white rounded-3xl shadow-sm p-6">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-bold text-gray-900">Recent Activity</h3>
                    <Globe className="w-4 h-4 text-gray-400" />
                  </div>
                  {stats ? (
                    stats.recentViews.length === 0 ? (
                      <div className="h-40 flex items-center justify-center text-gray-400 text-sm text-center px-4">
                        No visits yet — data appears once visitors browse the site.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {stats.recentViews.map((v, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-[#EEF1FB] text-[#5B4DFF] flex items-center justify-center shrink-0">
                              <Eye className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-gray-800 truncate">{pathLabel(v.path)}</p>
                              <p className="text-[11px] text-gray-400">{timeAgo(v.createdAt)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  ) : (
                    <div className="h-40 flex items-center justify-center text-gray-400">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  )}
                </div>
              </div>

              {/* Top pages */}
              <div className="bg-white rounded-3xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-bold text-gray-900">Top Pages</h3>
                  <span className="text-[11px] font-medium text-gray-400 bg-gray-100 px-3 py-1 rounded-full">Last 7 Days</span>
                </div>
                {stats ? (
                  stats.topPages.length === 0 ? (
                    <div className="py-8 text-center text-gray-400 text-sm">No traffic recorded yet.</div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
                      {stats.topPages.map((p) => {
                        const max = stats.topPages[0]?.views || 1;
                        return (
                          <div key={p.path}>
                            <div className="flex justify-between text-sm mb-1.5">
                              <span className="font-medium text-gray-700 truncate">{pathLabel(p.path)}</span>
                              <span className="text-gray-500 font-semibold shrink-0 ml-2">{p.views} views</span>
                            </div>
                            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-[#5B4DFF] to-[#8F85FF] rounded-full"
                                style={{ width: `${(p.views / max) * 100}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )
                ) : (
                  <div className="py-8 flex items-center justify-center text-gray-400">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === 'media' ? (
            <div className="bg-white rounded-3xl shadow-sm p-6 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-bold text-lg text-gray-900">Uploaded Files</h3>
                  <p className="text-xs text-gray-400 mt-1">{mediaFiles.length} file{mediaFiles.length !== 1 ? 's' : ''} in /public/uploads</p>
                </div>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleLibraryUpload}
                    disabled={uploadingPath === '__library__'}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-wait"
                  />
                  <button disabled={uploadingPath === '__library__'} className="flex items-center gap-2 bg-gradient-to-r from-primary to-orange-600 text-white px-5 py-2.5 rounded-xl font-medium text-sm shadow-lg shadow-primary/25 disabled:opacity-60">
                    {uploadingPath === '__library__' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    {uploadingPath === '__library__' ? 'Uploading…' : 'Upload File'}
                  </button>
                </div>
              </div>

              {loadingMedia ? (
                <div className="flex justify-center items-center h-48">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : mediaFiles.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                  <FolderOpen className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  <p className="font-medium">No files uploaded yet.</p>
                </div>
              ) : (
                <div className="space-y-8">
                  {([
                    { title: 'Invitation Documents', files: mediaFiles.filter((f) => f.type === 'document') },
                    { title: 'Pictures & Videos', files: mediaFiles.filter((f) => f.type !== 'document') },
                  ] as const).map((group) => (
                    group.files.length > 0 && (
                      <div key={group.title}>
                        <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                          {group.title === 'Invitation Documents' ? <FileText className="w-4 h-4 text-blue-500" /> : <ImageIcon className="w-4 h-4 text-primary" />}
                          {group.title}
                          <span className="text-xs font-normal text-gray-400">({group.files.length})</span>
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                          {group.files.map((file) => (
                            <div key={file.name} className="group relative aspect-video bg-gray-100 rounded-2xl overflow-hidden border border-gray-100">
                              {file.type === 'video' ? (
                                <video src={file.url} className="w-full h-full object-cover" />
                              ) : file.type === 'document' ? (
                                <div className="w-full h-full bg-blue-50 flex items-center justify-center">
                                  <FileText className="w-8 h-8 text-blue-500" />
                                </div>
                              ) : (
                                <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                              )}
                              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between gap-2">
                                <p className="text-white text-[11px] font-medium truncate" title={file.name}>{file.name}</p>
                                <div className="flex gap-1 shrink-0">
                                  <button
                                    onClick={() => { navigator.clipboard.writeText(file.url); notify('URL copied!'); }}
                                    className="p-1.5 bg-white/20 hover:bg-white/40 rounded-lg text-white transition-colors"
                                    title="Copy URL"
                                  >
                                    <Globe className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => deleteMedia(file.name)}
                                    className="p-1.5 bg-red-500/80 hover:bg-red-500 rounded-lg text-white transition-colors"
                                    title="Delete"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  ))}
                </div>
              )}
            </div>
          ) : livePreview ? (
            <div className="flex gap-6 h-[calc(100vh-11rem)]">
              <div className="w-[45%] min-w-[380px] bg-white rounded-3xl shadow-sm p-6 overflow-y-auto space-y-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  <Globe className="w-3.5 h-3.5" />
                  Live preview shows unsaved draft — click Save Changes to publish.
                </div>
                {activeTab === 'projectsPage'
                  ? renderFields({ milestones: (data?.strategy as any)?.milestones || [] }, ['strategy'], ctx)
                  : activeTab === 'strategy'
                  ? renderFields(Object.fromEntries(Object.entries((data?.strategy as any) || {}).filter(([k]) => k !== 'milestones')), ['strategy'], ctx)
                  : renderFields(data?.[activeTab], [activeTab], ctx)}
              </div>
              <div className="flex-1 bg-gray-900 rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                {/* Device switcher */}
                <div className="flex items-center justify-center gap-1 p-2 bg-gray-800 border-b border-gray-700">
                  {(
                    [
                      { id: 'desktop', icon: Monitor, label: 'Desktop · 1920×1080' },
                      { id: 'tablet', icon: Tablet, label: 'Tablet · 768×1024' },
                      { id: 'mobile', icon: Smartphone, label: 'Mobile · 390×844' },
                    ] as const
                  ).map((d) => (
                    <button
                      key={d.id}
                      onClick={() => setPreviewDevice(d.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        previewDevice === d.id
                          ? 'bg-primary text-white'
                          : 'text-gray-400 hover:text-white hover:bg-gray-700'
                      }`}
                    >
                      <d.icon className="w-4 h-4" />
                      {d.label}
                    </button>
                  ))}
                </div>
                <div
                  ref={previewPaneRef}
                  className="flex-1 overflow-hidden bg-gray-900 flex items-center justify-center"
                >
                  <div
                    className="shrink-0 rounded-lg overflow-hidden shadow-2xl ring-1 ring-white/10 transition-all duration-300"
                    style={{
                      width: previewDev.w * previewScale,
                      height: previewDev.h * previewScale,
                    }}
                  >
                    <iframe
                      key={`${activeTab}-${iframeVersion}`}
                      src={`/${getRouteForTab(activeTab)}`}
                      className="border-0 bg-white"
                      style={{
                        width: previewDev.w,
                        height: previewDev.h,
                        transform: `scale(${previewScale})`,
                        transformOrigin: 'top left',
                      }}
                      title="Live Preview"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl shadow-sm p-6 md:p-8 space-y-6">
              {activeTab === 'projectsPage'
                ? renderFields({ milestones: (data?.strategy as any)?.milestones || [] }, ['strategy'], ctx)
                : activeTab === 'strategy'
                ? renderFields(Object.fromEntries(Object.entries((data?.strategy as any) || {}).filter(([k]) => k !== 'milestones')), ['strategy'], ctx)
                : renderFields(data?.[activeTab], [activeTab], ctx)}
            </div>
          )}
        </div>
      </div>

      {/* Media Selector Modal */}
      {mediaSelectorState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Select Media</h3>
                <p className="text-sm text-gray-500 mt-1">Choose from your uploaded files</p>
              </div>
              <button 
                onClick={() => setMediaSelectorState({ isOpen: false, path: null, isVideo: false })}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
              {loadingMedia ? (
                <div className="flex justify-center items-center h-40">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : mediaFiles.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <FolderOpen className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  <p className="text-lg font-medium">No media files found.</p>
                  <p className="text-sm mt-2">Upload a new one using the form.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {mediaFiles.map(file => (
                    <button
                      key={file.name}
                      onClick={() => selectMedia(file.url)}
                      className="group relative aspect-video bg-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-lg hover:ring-2 hover:ring-primary transition-all focus:outline-none focus:ring-2 focus:ring-primary text-left"
                    >
                      {file.type === 'video' ? (
                        <video src={file.url} className="w-full h-full object-cover" />
                      ) : file.type === 'document' ? (
                        <div className="w-full h-full bg-blue-50 flex items-center justify-center">
                          <FileText className="w-8 h-8 text-blue-500" />
                        </div>
                      ) : (
                        <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                      )}
                      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                        <p className="text-white text-xs font-medium truncate" title={file.name}>{file.name}</p>
                        <p className="text-white/70 text-[10px] uppercase mt-0.5">{file.type}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-gray-100 bg-white flex justify-end gap-3">
              <button 
                onClick={() => setMediaSelectorState({ isOpen: false, path: null, isVideo: false })}
                className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Item Editor Modal */}
      {editItem && data && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setEditItem(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100 bg-gray-50">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Edit {prettyLabel(String(editItem[editItem.length - 2] ?? 'Item'))}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Item {Number(editItem[editItem.length - 1]) + 1} — remember to Save Changes afterwards
                </p>
              </div>
              <button
                onClick={() => setEditItem(null)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {(() => {
                const item = getAtPath(data, editItem);
                const view = withExtras(item, editItem.slice(0, -1).join('.'));
                return view && typeof view === 'object'
                  ? renderFields(view, editItem, ctx)
                  : <p className="text-sm text-gray-500">Item not found.</p>;
              })()}
            </div>
            <div className="p-4 border-t border-gray-100 bg-white flex justify-end">
              <button
                onClick={() => setEditItem(null)}
                className="px-6 py-2.5 bg-[#1B2559] hover:bg-[#141b3f] text-white font-medium rounded-lg transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Modal — delete / logout / destructive actions */}
      {confirmModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setConfirmModal(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 text-center">
              <div className={`w-14 h-14 rounded-full border flex items-center justify-center mx-auto mb-4 ${confirmModal.danger ? 'bg-red-50 border-red-100' : 'bg-amber-50 border-amber-100'}`}>
                {confirmModal.danger ? <Trash2 className="w-6 h-6 text-red-500" /> : <LogOut className="w-6 h-6 text-amber-500" />}
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">{confirmModal.title}</h3>
              <p className="text-sm text-gray-500 mb-6">{confirmModal.message}</p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setConfirmModal(null)}
                  className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={() => { const a = confirmModal.action; setConfirmModal(null); a(); }}
                  className={`px-5 py-2.5 font-medium rounded-lg transition-colors text-sm text-white ${confirmModal.danger ? 'bg-red-500 hover:bg-red-600' : 'bg-primary hover:bg-primary-dark'}`}
                >
                  {confirmModal.danger ? 'Yes, Delete' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Save-error Alert Modal */}
      {saveAlert && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSaveAlert(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-4">
                <X className="w-7 h-7 text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">Save Failed</h3>
              <p className="text-sm text-gray-500 mb-5">Some fields are missing or invalid. Click one to jump to it:</p>
              <div className="max-h-60 overflow-y-auto space-y-2 text-left">
                {saveAlert.map((issue, i) => (
                  <button
                    key={i}
                    onClick={() => jumpToIssuePath(issue.path)}
                    className="w-full flex items-start gap-3 p-3 rounded-xl border border-red-100 bg-red-50/50 hover:bg-red-50 transition-colors text-left"
                  >
                    <MapPin className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-800 break-all">{issue.path}</p>
                      <p className="text-xs text-red-500 mt-0.5">{issue.message}</p>
                    </div>
                  </button>
                ))}
              </div>
              <button
                onClick={() => setSaveAlert(null)}
                className="mt-5 px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

function renderFields(obj: any, path: FieldPath, ctx: FieldContext) {
  if (!obj) return null;
  // Merge in known fields missing from stored data (e.g. newly added settings).
  obj = withExtras(obj, path.join('.'));

  return Object.keys(obj).map(key => {
    const value = obj[key];
    const currentPath: FieldPath = [...path, key];

    // Hide internal/unused fields from the editor.
    if (HIDDEN_KEYS.has(key) || HIDDEN_PATHS.has(currentPath.join('.'))) return null;

    if (Array.isArray(value)) {
      const isScalarList = value.every((it) => it === null || typeof it !== 'object');
      return (
        <div key={key} data-field={currentPath.join('.')} className="border-t border-gray-200 pt-8 mt-8 first:border-0 first:pt-0 first:mt-0">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-xl text-gray-900">{prettyLabel(key)}</h3>
              <p className="text-sm text-gray-500 mt-1">{value.length} item{value.length !== 1 ? 's' : ''}</p>
            </div>
            <button
              type="button"
              onClick={() => ctx.addListItem(currentPath)}
              className="flex items-center gap-2 text-sm font-medium bg-primary text-white hover:bg-primary-dark px-4 py-2.5 rounded-lg transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add Item
            </button>
          </div>

          {isScalarList ? (
            <div className="space-y-3">
              {value.map((item, index) => {
                const itemPath: FieldPath = [...currentPath, index];
                return (
                  <div key={index} className="flex items-start gap-3">
                    {RICHTEXT_SCALAR_LISTS.has(key) ? (
                      <div className="flex-1 min-w-0">
                        <RichTextEditor
                          value={item ?? ''}
                          onChange={(html) => ctx.updateField(itemPath, html)}
                        />
                      </div>
                    ) : (
                    <input
                      type="text"
                      value={item ?? ''}
                      onChange={(e) => ctx.updateField(itemPath, e.target.value)}
                      className="flex-1 bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
                    />
                    )}
                    <button
                      type="button"
                      onClick={() => ctx.removeListItem(itemPath)}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors shrink-0"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {value.map((item, index) => {
                const itemPath: FieldPath = [...currentPath, index];
                const pk = itemPath.join('.');
                const open = ctx.expandedKeys.has(pk);
                const title = getItemTitle(item);
                return (
                  <div key={index} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="flex items-center gap-3 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => ctx.toggleItem(pk)}
                        className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors shrink-0"
                        title={open ? 'Collapse' : 'Expand'}
                      >
                        {open ? <ChevronDown className="w-4 h-4 text-gray-500" /> : <ChevronRight className="w-4 h-4 text-gray-500" />}
                      </button>
                      <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                        {index + 1}
                      </div>
                      <span className="text-sm font-semibold text-gray-700 truncate flex-1">
                        {title || `Item ${index + 1}`}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => ctx.openEditItem?.(itemPath)}
                          className="flex items-center gap-1.5 text-xs font-medium text-primary hover:bg-primary/10 px-3 py-1.5 rounded-lg transition-colors"
                          title="Edit in modal"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => ctx.removeListItem(itemPath)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                          title="Remove this item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {open && (
                      <div className="border-t border-gray-100 px-5 py-4 bg-gray-50/50">
                        {typeof item === 'object' && item !== null
                          ? renderFields(withExtras(item, currentPath.join('.')), itemPath, ctx)
                          : null}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    if (typeof value === 'object' && value !== null) {
      return (
        <div key={key} data-field={currentPath.join('.')} className="bg-gray-50 rounded-xl p-6 border border-gray-200">
          <h3 className="font-bold text-lg text-gray-900 mb-6 pb-4 border-b border-gray-200">{prettyLabel(key)}</h3>
          {renderFields(value, currentPath, ctx)}
        </div>
      );
    }

    // Media fields
    if (key.toLowerCase().includes('image') || key.toLowerCase().includes('video')) {
      const isVideo = key.toLowerCase().includes('video');
      return (
        <div key={key} data-field={currentPath.join('.')} className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">{prettyLabel(key)}</label>
          <div className="flex items-end gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={value ?? ''}
                onChange={(e) => ctx.updateField(currentPath, e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm mb-3"
                placeholder="/uploads/..."
              />
              <div className="flex gap-2">
                <div className="relative">
                  <input
                    type="file"
                    accept={isVideo ? "video/*" : "image/*"}
                    onChange={(e) => ctx.handleUpload(e, currentPath)}
                    disabled={ctx.uploadingPath === currentPath.join('.')}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-wait"
                  />
                  <button type="button" disabled={ctx.uploadingPath === currentPath.join('.')} className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium text-sm transition-colors disabled:opacity-60">
                    {ctx.uploadingPath === currentPath.join('.')
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : isVideo ? <Video className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
                    {ctx.uploadingPath === currentPath.join('.') ? 'Uploading…' : 'Upload New'}
                  </button>
                </div>
                <button 
                  type="button" 
                  onClick={() => ctx.openMediaSelector?.(currentPath, isVideo)}
                  className="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary px-4 py-2 rounded-lg font-medium text-sm transition-colors"
                >
                  <FolderOpen className="w-4 h-4" />
                  Select Existing
                </button>
              </div>
            </div>
            {value && !isVideo && (
              <div className="w-24 h-24 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden shrink-0">
                <img src={value} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
            {value && isVideo && (
              <div className="w-32 h-24 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden shrink-0">
                <video src={value} className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        </div>
      );
    }

    // Document fields (PDF) - documentUrl inside announcements auto-generates
    // the invitation letter server-side; no manual file input needed.
    if (key === 'documentUrl' && currentPath.includes('announcements')) {
      const itemPath = currentPath.slice(0, -1);
      const busy = ctx.generatingPath === itemPath.join('.');
      return (
        <div key={key} data-field={currentPath.join('.')} className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">Invitation Document</label>
          <div className="flex items-center gap-3 p-4 bg-orange-50/60 border border-orange-100 rounded-xl">
            <button
              type="button"
              onClick={() => ctx.generatePdf?.(itemPath)}
              disabled={busy}
              className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-4 py-2.5 rounded-lg font-medium text-sm transition-colors disabled:opacity-60 shrink-0"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
              {busy ? 'Generating…' : 'Generate Invitation PDF'}
            </button>
            {value ? (
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary text-sm hover:underline flex items-center gap-1.5 min-w-0"
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span className="truncate">{String(value).split('/').pop()}</span>
              </a>
            ) : (
              <span className="text-xs text-gray-400">No document yet — generate one from the event details above.</span>
            )}
          </div>
        </div>
      );
    }

    if (key === 'documentUrl') {
      return (
        <div key={key} data-field={currentPath.join('.')} className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">{prettyLabel(key)}</label>
          <div className="flex items-end gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={value ?? ''}
                onChange={(e) => ctx.updateField(currentPath, e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm mb-3"
                placeholder="/uploads/..."
              />
              <div className="flex gap-2">
                <div className="relative">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => ctx.handleUpload(e, currentPath)}
                    disabled={ctx.uploadingPath === currentPath.join('.')}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-wait"
                  />
                  <button type="button" disabled={ctx.uploadingPath === currentPath.join('.')} className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium text-sm transition-colors disabled:opacity-60">
                    {ctx.uploadingPath === currentPath.join('.') ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                    {ctx.uploadingPath === currentPath.join('.') ? 'Uploading…' : 'Upload PDF'}
                  </button>
                </div>
                <button 
                  type="button" 
                  onClick={() => ctx.openMediaSelector?.(currentPath, false)}
                  className="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary px-4 py-2 rounded-lg font-medium text-sm transition-colors"
                >
                  <FolderOpen className="w-4 h-4" />
                  Select Existing
                </button>
              </div>
            </div>
            {value && (
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary text-sm hover:underline flex items-center gap-1"
              >
                <FileText className="w-4 h-4" />
                View PDF
              </a>
            )}
          </div>
        </div>
      );
    }

    // Date fields — milestone dates are month+year only (two dropdowns, since
    // <input type="month"> is unsupported in Firefox/Safari).
    if (key === 'date') {
      if (currentPath.includes('milestones')) {
        const ym = toMonthValue(value ?? '');
        const [y, m] = ym ? ym.split('-') : ['', ''];
        const selCls = 'w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm cursor-pointer';
        const setYM = (ny: string, nm: string) => ctx.updateField(currentPath, ny && nm ? `${ny}-${nm}` : '');
        const thisYear = new Date().getFullYear();
        return (
          <div key={key} data-field={currentPath.join('.')} className="mb-6">
            <label className="block text-sm font-bold text-gray-700 mb-2">{prettyLabel(key)}</label>
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <select value={m} onChange={(e) => setYM(y || String(thisYear), e.target.value)} className={`${selCls} pl-10`}>
                  <option value="" disabled>— Month —</option>
                  {MONTH_NAMES.map((n, i) => <option key={n} value={String(i + 1).padStart(2, '0')}>{n}</option>)}
                </select>
              </div>
              <select value={y} onChange={(e) => setYM(e.target.value, m || '01')} className={selCls}>
                <option value="" disabled>— Year —</option>
                {Array.from({ length: thisYear - 1980 + 6 }, (_, i) => thisYear + 5 - i).map((yr) => <option key={yr} value={yr}>{yr}</option>)}
              </select>
            </div>
            {value && !ym && (
              <p className="text-xs text-amber-600 mt-1.5">Current value "{value}" has no month — pick a new date to update it.</p>
            )}
          </div>
        );
      }
      return (
        <div key={key} data-field={currentPath.join('.')} className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">{prettyLabel(key)}</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="date"
              value={value ?? ''}
              onChange={(e) => ctx.updateField(currentPath, e.target.value)}
              onClick={(e) => (e.target as HTMLInputElement).showPicker?.()}
              className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm cursor-pointer"
            />
          </div>
        </div>
      );
    }

    // Time fields
    if (key === 'time') {
      return (
        <div key={key} data-field={currentPath.join('.')} className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">{prettyLabel(key)}</label>
          <div className="relative">
            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="time"
              value={value ?? ''}
              onChange={(e) => ctx.updateField(currentPath, e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
            />
          </div>
        </div>
      );
    }

    // Meeting type (online/offline) — dropdown picker
    if (key === 'meetingType') {
      return (
        <div key={key} data-field={currentPath.join('.')} className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">{prettyLabel(key)}</label>
          <select
            value={value || 'offline'}
            onChange={(e) => ctx.updateField(currentPath, e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
          >
            <option value="offline">Offline (In-Person)</option>
            <option value="online">Online (Virtual)</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </div>
      );
    }

    // Percentage fields — digits/%/* only, with % suffix hint
    if (key === 'percentage') {
      return (
        <div key={key} data-field={currentPath.join('.')} className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">{prettyLabel(key)}</label>
          <div className="relative">
            <input
              type="text"
              inputMode="decimal"
              pattern="[0-9.%*]+"
              value={value ?? ''}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9.%*]/g, '');
                ctx.updateField(currentPath, v);
              }}
              placeholder="e.g. 51%"
              className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 pr-10 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium">%</span>
          </div>
        </div>
      );
    }

    // Block numbering ("01", "02"…) — digits only
    if (key === 'number') {
      return (
        <div key={key} data-field={currentPath.join('.')} className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">{prettyLabel(key)}</label>
          <input
            type="text"
            inputMode="numeric"
            value={value ?? ''}
            onChange={(e) => ctx.updateField(currentPath, e.target.value.replace(/[^0-9]/g, ''))}
            placeholder="e.g. 04"
            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
          />
        </div>
      );
    }

    // Year fields — numeric picker
    if (key === 'year') {
      return (
        <div key={key} data-field={currentPath.join('.')} className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">{prettyLabel(key)}</label>
          <input
            type="number"
            min={1900}
            max={2100}
            step={1}
            value={value ?? ''}
            onChange={(e) => ctx.updateField(currentPath, e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
          />
        </div>
      );
    }

    // URL-ish fields — link inputs
    if (/link$|url$|^href$/i.test(key) && key !== 'documentUrl') {
      return (
        <div key={key} data-field={currentPath.join('.')} className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">
            {/zoom/i.test(key) && <VideoIcon className="w-4 h-4 inline mr-1" />}
            {/maps/i.test(key) && <MapPin className="w-4 h-4 inline mr-1" />}
            {prettyLabel(key)}
          </label>
          <input
            type="url"
            value={value ?? ''}
            onChange={(e) => ctx.updateField(currentPath, e.target.value)}
            placeholder={/zoom/i.test(key) ? 'https://zoom.us/j/...' : /maps/i.test(key) ? 'https://maps.google.com/...' : 'https://...'}
            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
          />
        </div>
      );
    }

    // Fields with a fixed vocabulary — strict dropdown picker
    if (SELECT_OPTIONS[key]) {
      const opts = SELECT_OPTIONS[key];
      const current = value ?? '';
      return (
        <div key={key} data-field={currentPath.join('.')} className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">{prettyLabel(key)}</label>
          <select
            value={current}
            onChange={(e) => ctx.updateField(currentPath, e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
          >
            <option value="" disabled>— Select —</option>
            {opts.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
            {current && !opts.includes(current) && <option value={current}>{current}</option>}
          </select>
        </div>
      );
    }

    // Fields with a fixed vocabulary — free text + dropdown suggestions
    if (DATALIST_OPTIONS[key]) {
      const listId = `dl-${currentPath.join('-')}`;
      return (
        <div key={key} data-field={currentPath.join('.')} className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">{prettyLabel(key)}</label>
          <input
            type="text"
            list={listId}
            value={value ?? ''}
            onChange={(e) => ctx.updateField(currentPath, e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
          />
          <datalist id={listId}>
            {DATALIST_OPTIONS[key].map((opt) => <option key={opt} value={opt} />)}
          </datalist>
        </div>
      );
    }

    // Boolean fields
    if (typeof value === 'boolean') {
      return (
        <div key={key} data-field={currentPath.join('.')} className="mb-6 flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <input
            type="checkbox"
            checked={value}
            onChange={(e) => ctx.updateField(currentPath, e.target.checked)}
            className="w-5 h-5 text-primary rounded focus:ring-primary focus:ring-2"
          />
          <label className="text-sm font-semibold text-gray-700 cursor-pointer">
            {prettyLabel(key)}
          </label>
        </div>
      );
    }

    // Text fields — whitelisted keys get the rich-text editor (their values are
    // rendered as HTML by <RichText> on the site); other long strings get a
    // plain textarea so no HTML tags end up in plain-text render contexts.
    const strValue = typeof value === 'string' ? value : String(value ?? '');
    const isRichText = RICH_TEXT_KEYS.has(key);
    const isMultiline = !isRichText && strValue.length > 100;

    return (
      <div key={key} data-field={currentPath.join('.')} className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          {prettyLabel(key)}
        </label>
        {isRichText ? (
          <RichTextEditor
            value={strValue}
            onChange={(html) => ctx.updateField(currentPath, html)}
          />
        ) : isMultiline ? (
          <textarea
            value={strValue}
            onChange={(e) => ctx.updateField(currentPath, e.target.value)}
            rows={4}
            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none resize-y transition-all shadow-sm"
          />
        ) : (
          <input
            type="text"
            value={strValue}
            onChange={(e) => ctx.updateField(currentPath, e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
          />
        )}
      </div>
    );
  });
}
