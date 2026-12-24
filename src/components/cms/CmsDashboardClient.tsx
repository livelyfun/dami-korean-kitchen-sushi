"use client";

import * as React from "react";
import {
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Film,
  Fingerprint,
  FolderOpen,
  HelpCircle,
  Image as ImageIcon,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UtensilsCrossed,
  X,
  AlertTriangle,
} from "lucide-react";
import { CmsLoginView } from "@/components/cms/CmsLoginView";
import { NeuThemeSwitch } from "@/components/cms/NeuThemeSwitch";
import { BilingualFieldPair } from "@/components/cms/BilingualFieldPair";
import { CmsQuickTranslatorDialog } from "@/components/cms/CmsQuickTranslatorDialog";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
  MAX_IMAGE_UPLOAD_BYTES,
  MAX_VIDEO_UPLOAD_BYTES,
  cmsCreateCategorySchema,
  cmsCreateHeroSlideSchema,
  cmsCreateMenuItemSchema,
  cmsFaqSchema,
  cmsReviewSchema,
  cmsSecuritySettingsSchema,
  cmsSiteProfileSchema,
  cmsUpdateCategorySchema,
  cmsUpdateFaqSchema,
  cmsUpdateHeroSlideSchema,
  cmsUpdateMenuItemSchema,
  cmsUpdateReviewSchema,
  evaluatePasswordStrength,
  extractFieldErrors,
} from "@/lib/validation";

function FormErrorBanner({ errors }: { errors: Record<string, string> }) {
  const entries = Object.entries(errors);
  if (entries.length === 0) return null;
  return (
    <div
      role="alert"
      className="rounded-2xl bg-[var(--neu-danger-soft)] px-4 py-3 text-xs text-[var(--neu-danger)] space-y-1"
    >
      <p className="font-bold">Please fix the following before saving:</p>
      <ul className="list-disc pl-4 space-y-0.5">
        {entries.map(([field, msg]) => (
          <li key={field}>{msg}</li>
        ))}
      </ul>
    </div>
  );
}

type NeuTheme = "light" | "dark";
const NEU_THEME_STORAGE_KEY = "dami-cms-theme";

function Button({
  variant = "default",
  size = "default",
  className = "",
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "danger";
  size?: "default" | "sm" | "lg";
}) {
  const sizeCls =
    size === "sm"
      ? "h-8 px-3.5 text-xs"
      : size === "lg"
        ? "h-12 px-7 text-sm"
        : "h-10 px-5 text-sm";
  const varCls =
    variant === "outline"
      ? "neu-btn font-medium"
      : variant === "danger"
        ? "neu-btn text-[var(--neu-danger)] hover:text-[var(--neu-danger)] font-semibold"
        : "neu-btn-accent font-semibold";
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full ${sizeCls} ${varCls} ${className}`}
      {...props}
    />
  );
}

function Input({
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`neu-input flex h-11 rounded-2xl px-4 py-2 text-sm ${className}`}
      {...props}
    />
  );
}

function Select({
  className = "",
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`neu-input flex h-11 rounded-2xl px-4 py-2 text-sm cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

function Textarea({
  className = "",
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`neu-input flex min-h-[96px] rounded-2xl px-4 py-3 text-sm ${className}`}
      {...props}
    />
  );
}

function Badge({
  variant = "outline",
  className = "",
  children,
}: {
  variant?: "gold" | "outline" | "crimson";
  className?: string;
  children: React.ReactNode;
}) {
  const varCls =
    variant === "gold"
      ? "bg-[var(--neu-accent-soft)] text-[var(--neu-accent)]"
      : variant === "crimson"
        ? "bg-[var(--neu-danger-soft)] text-[var(--neu-danger)]"
        : "neu-raised-sm text-[var(--neu-text-secondary)]";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${varCls} ${className}`}
    >
      {children}
    </span>
  );
}

type TabId =
  | "overview"
  | "menu"
  | "categories"
  | "hero"
  | "reservations"
  | "reviews-faqs"
  | "site"
  | "media"
  | "security";

interface ToastState {
  id: number;
  type: "success" | "error";
  message: string;
}

interface OverviewData {
  counts: {
    menuItemsCount: number;
    availableMenuItemsCount: number;
    categoriesCount: number;
    heroSlidesCount: number;
    reservationsCount: number;
    confirmedReservationsCount: number;
    testimonialsCount: number;
    faqsCount: number;
    mediaAssetsCount: number;
  };
  recentReservations: Array<{
    id: number;
    confirmationCode: string;
    guestName: string;
    partySize: number;
    reservationDate: string;
    reservationTime: string;
    seatingPreference: string;
    status: string;
  }>;
}

interface CmsMenuItem {
  id: number;
  categoryId: number;
  categorySlug: string;
  categoryName: string;
  slug: string;
  name: string;
  nameKo: string;
  description: string;
  priceRon: number;
  weightGrams: number | null;
  spiceLevel: number;
  dietaryTags: string[];
  isSignature: boolean;
  isAvailable: boolean;
  storageKey: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  sortOrder: number;
}

interface CmsCategory {
  id: number;
  slug: string;
  name: string;
  nameKo: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  itemCount?: number;
}

interface CmsHeroSlide {
  id: number;
  slug: string;
  eyebrowKo: string;
  title: string;
  subtitle: string | null;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  storageKey: string | null;
  imageUrl: string;
  imageAlt: string;
  videoUrl: string | null;
  posterUrl: string | null;
  sortOrder: number;
  isActive: boolean;
}

interface CmsReservation {
  id: number;
  confirmationCode: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  partySize: number;
  reservationDate: string;
  reservationTime: string;
  seatingPreference: string;
  specialRequests: string | null;
  status: string;
}

interface CmsReview {
  id: number;
  authorName: string;
  source: string;
  rating: number;
  quote: string;
  visitType: string | null;
  isFeatured: boolean;
  sortOrder: number;
}

interface CmsFaq {
  id: number;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  isActive: boolean;
}

interface CmsMediaAsset {
  id: number;
  storageKey: string;
  secureUrl: string;
  width: number | null;
  height: number | null;
  format: string | null;
  altText: string;
  folder: string;
}

interface CmsSiteProfile {
  brandName: string;
  tagline: string;
  subline: string;
  address: string;
  neighborhood: string;
  city: string;
  country: string;
  postalCode: string;
  phone: string;
  phoneHref: string;
  email: string;
  hoursWeekday: string;
  hoursSunday: string;
  rating: number;
  reviewCount: number;
  mapsUrl: string;
  coordinates: { lat: number; lng: number };
  priceRange: string;
  logoUrl?: string;
  socialLinks?: {
    facebook?: string;
    instagram?: string;
  };
  videoUrls?: {
    heroCinematic: string;
    locationMapTour: string;
    signatureCraft: string;
  };
}

interface CmsDashboardClientProps {
  initialAuthenticated: boolean;
  initialUsername: string;
  initialAdminPath: string;
}

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
  { id: "menu", label: "Menu Items", icon: UtensilsCrossed },
  { id: "categories", label: "Categories", icon: FolderOpen },
  { id: "hero", label: "Hero Slides & Videos", icon: Film },
  { id: "reservations", label: "Reservations", icon: CalendarCheck },
  { id: "reviews-faqs", label: "Reviews & FAQs", icon: MessageSquareQuote },
  { id: "site", label: "Site Profile & Hours", icon: Settings },
  { id: "media", label: "Media Library", icon: ImageIcon },
  { id: "security", label: "Admin Access & Security", icon: ShieldCheck },
];

function slugify(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

function PaginationBar({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (p: number) => void;
}) {
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--neu-shadow-subtle-dark)]/25 text-xs text-[var(--neu-text-muted)]">
      <span>
        Showing <strong className="text-[var(--neu-text)]">{start}–{end}</strong> of{" "}
        <strong className="text-[var(--neu-text)]">{total}</strong> records
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="neu-btn inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-semibold"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>
        <span className="px-2 font-medium text-[var(--neu-text)] tabular-nums">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="neu-btn inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-semibold"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function CmsDashboardClient({
  initialAuthenticated,
  initialUsername,
  initialAdminPath,
}: CmsDashboardClientProps) {
  const [authenticated, setAuthenticated] = React.useState(initialAuthenticated);
  const [username, setUsername] = React.useState(initialUsername);
  const [adminPath, setAdminPath] = React.useState(initialAdminPath);
  const [activeTab, setActiveTab] = React.useState<TabId>("overview");
  const [toast, setToast] = React.useState<ToastState | null>(null);
  const [theme, setTheme] = React.useState<NeuTheme>("light");
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [translatorOpen, setTranslatorOpen] = React.useState(false);

  // Native <dialog> ref for confirmation modal (Modern Web Guidance: dialog)
  const confirmDialogRef = React.useRef<HTMLDialogElement>(null);

  // Load persisted Soft UI theme & sync across tabs
  React.useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem(NEU_THEME_STORAGE_KEY);
        if (saved === "light" || saved === "dark") {
          setTheme(saved);
        }
      } catch {
        // localStorage may be blocked in restricted contexts
      }
    });
    const onStorage = (e: StorageEvent) => {
      if (
        e.key === NEU_THEME_STORAGE_KEY &&
        (e.newValue === "light" || e.newValue === "dark")
      ) {
        setTheme(e.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const toggleTheme = React.useCallback(() => {
    setTheme((prev) => {
      const next: NeuTheme = prev === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(NEU_THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  // Close mobile sidebar drawer on Escape
  React.useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileNavOpen]);

  // Login form state
  const [loginUser, setLoginUser] = React.useState("");
  const [loginPass, setLoginPass] = React.useState("");
  const [loginBusy, setLoginBusy] = React.useState(false);
  const [loginError, setLoginError] = React.useState<string | null>(null);

  // Confirmation dialog state
  const [confirmAction, setConfirmAction] = React.useState<{
    title: string;
    message: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  React.useEffect(() => {
    const dialog = confirmDialogRef.current;
    if (!dialog) return;
    if (confirmAction) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [confirmAction]);

  const showToast = React.useCallback((type: "success" | "error", message: string) => {
    setToast({ id: Date.now(), type, message });
  }, []);

  React.useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  // Tab states
  const [overview, setOverview] = React.useState<OverviewData | null>(null);

  // Menu tab state
  const [allCategories, setAllCategories] = React.useState<Array<{ id: number; slug: string; name: string }>>([]);
  const [menuItems, setMenuItems] = React.useState<CmsMenuItem[]>([]);
  const [menuTotal, setMenuTotal] = React.useState(0);
  const [menuPages, setMenuPages] = React.useState(1);
  const [menuPage, setMenuPage] = React.useState(1);
  const [menuQ, setMenuQ] = React.useState("");
  const [menuCatFilter, setMenuCatFilter] = React.useState("all");
  const [menuDietFilter, setMenuDietFilter] = React.useState("all");
  const [menuSigFilter, setMenuSigFilter] = React.useState("all");
  const [menuAvailFilter, setMenuAvailFilter] = React.useState("all");
  const [editingDish, setEditingDish] = React.useState<Partial<CmsMenuItem> | null>(null);

  // Categories tab state
  const [categories, setCategories] = React.useState<CmsCategory[]>([]);
  const [catTotal, setCatTotal] = React.useState(0);
  const [catPages, setCatPages] = React.useState(1);
  const [catPage, setCatPage] = React.useState(1);
  const [catQ, setCatQ] = React.useState("");
  const [editingCategory, setEditingCategory] = React.useState<Partial<CmsCategory> | null>(null);

  // Hero slides state
  const [heroSlides, setHeroSlides] = React.useState<CmsHeroSlide[]>([]);
  const [editingSlide, setEditingSlide] = React.useState<Partial<CmsHeroSlide> | null>(null);

  // Reservations state
  const [reservations, setReservations] = React.useState<CmsReservation[]>([]);
  const [resTotal, setResTotal] = React.useState(0);
  const [resPages, setResPages] = React.useState(1);
  const [resPage, setResPage] = React.useState(1);
  const [resStatus, setResStatus] = React.useState("all");
  const [resDate, setResDate] = React.useState("");
  const [resQ, setResQ] = React.useState("");

  // Reviews & FAQs state
  const [reviews, setReviews] = React.useState<CmsReview[]>([]);
  const [revTotal, setRevTotal] = React.useState(0);
  const [revPages, setRevPages] = React.useState(1);
  const [revPage, setRevPage] = React.useState(1);
  const [revQ, setRevQ] = React.useState("");
  const [editingReview, setEditingReview] = React.useState<Partial<CmsReview> | null>(null);

  const [faqs, setFaqs] = React.useState<CmsFaq[]>([]);
  const [faqTotal, setFaqTotal] = React.useState(0);
  const [faqPages, setFaqPages] = React.useState(1);
  const [faqPage, setFaqPage] = React.useState(1);
  const [faqQ, setFaqQ] = React.useState("");
  const [editingFaq, setEditingFaq] = React.useState<Partial<CmsFaq> | null>(null);

  // Site profile state
  const [siteProfile, setSiteProfile] = React.useState<CmsSiteProfile | null>(null);
  const [siteSaving, setSiteSaving] = React.useState(false);

  // Media library state
  const [mediaAssets, setMediaAssets] = React.useState<CmsMediaAsset[]>([]);
  const [mediaTotal, setMediaTotal] = React.useState(0);
  const [mediaPages, setMediaPages] = React.useState(1);
  const [mediaPage, setMediaPage] = React.useState(1);
  const [mediaQ, setMediaQ] = React.useState("");
  const [uploadingMedia, setUploadingMedia] = React.useState(false);
  const [uploadAlt, setUploadAlt] = React.useState("");

  // Security settings state
  const [secAdminPath, setSecAdminPath] = React.useState(initialAdminPath);
  const [secUsername, setSecUsername] = React.useState(initialUsername);
  const [secNewPassword, setSecNewPassword] = React.useState("");
  const [secCurrentPassword, setSecCurrentPassword] = React.useState("");
  const [secSaving, setSecSaving] = React.useState(false);

  // Per-form validation error state (client + server Zod fieldErrors)
  const [dishErrors, setDishErrors] = React.useState<Record<string, string>>({});
  const [catErrors, setCatErrors] = React.useState<Record<string, string>>({});
  const [slideErrors, setSlideErrors] = React.useState<Record<string, string>>({});
  const [reviewErrors, setReviewErrors] = React.useState<Record<string, string>>({});
  const [faqErrors, setFaqErrors] = React.useState<Record<string, string>>({});
  const [siteErrors, setSiteErrors] = React.useState<Record<string, string>>({});
  const [secErrors, setSecErrors] = React.useState<Record<string, string>>({});

  const loadOverview = React.useCallback(async () => {
    const res = await fetch("/api/cms/overview");
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    const json = await res.json();
    if (json.ok) {
      setOverview({ counts: json.counts, recentReservations: json.recentReservations });
    }
  }, []);

  const loadCategories = React.useCallback(async () => {
    const sp = new URLSearchParams({
      q: catQ,
      page: String(catPage),
      limit: "8",
    });
    const res = await fetch(`/api/cms/categories?${sp}`);
    const json = await res.json();
    if (json.ok) {
      setCategories(json.categories);
      setAllCategories(json.allCategories || []);
      setCatTotal(json.total);
      setCatPages(json.totalPages);
      if (typeof json.page === "number" && json.page !== catPage) {
        setCatPage(json.page);
      }
    }
  }, [catQ, catPage]);

  const loadMenu = React.useCallback(async () => {
    const sp = new URLSearchParams({
      q: menuQ,
      category: menuCatFilter,
      dietary: menuDietFilter,
      signature: menuSigFilter,
      available: menuAvailFilter,
      page: String(menuPage),
      limit: "8",
    });
    const res = await fetch(`/api/cms/menu?${sp}`);
    const json = await res.json();
    if (json.ok) {
      setMenuItems(json.items);
      setMenuTotal(json.total);
      setMenuPages(json.totalPages);
      if (typeof json.page === "number" && json.page !== menuPage) {
        setMenuPage(json.page);
      }
    }
  }, [menuQ, menuCatFilter, menuDietFilter, menuSigFilter, menuAvailFilter, menuPage]);

  const loadHero = React.useCallback(async () => {
    const res = await fetch("/api/cms/hero");
    const json = await res.json();
    if (json.ok) setHeroSlides(json.slides);
  }, []);

  const loadReservations = React.useCallback(async () => {
    const sp = new URLSearchParams({
      status: resStatus,
      date: resDate,
      q: resQ,
      page: String(resPage),
      limit: "8",
    });
    const res = await fetch(`/api/cms/reservations?${sp}`);
    const json = await res.json();
    if (json.ok) {
      setReservations(json.reservations);
      setResTotal(json.total);
      setResPages(json.totalPages);
      if (typeof json.page === "number" && json.page !== resPage) {
        setResPage(json.page);
      }
    }
  }, [resStatus, resDate, resQ, resPage]);

  const loadReviews = React.useCallback(async () => {
    const sp = new URLSearchParams({ q: revQ, page: String(revPage), limit: "6" });
    const res = await fetch(`/api/cms/reviews?${sp}`);
    const json = await res.json();
    if (json.ok) {
      setReviews(json.reviews);
      setRevTotal(json.total);
      setRevPages(json.totalPages);
      if (typeof json.page === "number" && json.page !== revPage) {
        setRevPage(json.page);
      }
    }
  }, [revQ, revPage]);

  const loadFaqs = React.useCallback(async () => {
    const sp = new URLSearchParams({ q: faqQ, page: String(faqPage), limit: "6" });
    const res = await fetch(`/api/cms/faqs?${sp}`);
    const json = await res.json();
    if (json.ok) {
      setFaqs(json.faqs);
      setFaqTotal(json.total);
      setFaqPages(json.totalPages);
      if (typeof json.page === "number" && json.page !== faqPage) {
        setFaqPage(json.page);
      }
    }
  }, [faqQ, faqPage]);

  const loadSite = React.useCallback(async () => {
    const res = await fetch("/api/cms/site");
    const json = await res.json();
    if (json.ok) setSiteProfile(json.profile);
  }, []);

  const loadMedia = React.useCallback(async () => {
    const sp = new URLSearchParams({ q: mediaQ, page: String(mediaPage), limit: "8" });
    const res = await fetch(`/api/cms/media?${sp}`);
    const json = await res.json();
    if (json.ok) {
      setMediaAssets(json.assets);
      setMediaTotal(json.total);
      setMediaPages(json.totalPages);
      if (typeof json.page === "number" && json.page !== mediaPage) {
        setMediaPage(json.page);
      }
    }
  }, [mediaQ, mediaPage]);

  React.useEffect(() => {
    if (!authenticated) return;
    const timer = setTimeout(() => {
      void loadOverview();
      void loadCategories();
    }, 0);
    return () => clearTimeout(timer);
  }, [authenticated, loadOverview, loadCategories]);

  React.useEffect(() => {
    if (!authenticated) return;
    const timer = setTimeout(() => {
      if (activeTab === "menu") void loadMenu();
      else if (activeTab === "categories") void loadCategories();
      else if (activeTab === "hero") void loadHero();
      else if (activeTab === "reservations") void loadReservations();
      else if (activeTab === "reviews-faqs") {
        void loadReviews();
        void loadFaqs();
      } else if (activeTab === "site") void loadSite();
      else if (activeTab === "media") void loadMedia();
    }, 0);
    return () => clearTimeout(timer);
  }, [
    authenticated,
    activeTab,
    loadMenu,
    loadCategories,
    loadHero,
    loadReservations,
    loadReviews,
    loadFaqs,
    loadSite,
    loadMedia,
  ]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginBusy(true);
    try {
      const res = await fetch("/api/cms/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUser, password: loginPass }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setLoginError(json.error || "Sign in failed.");
        return;
      }
      setAuthenticated(true);
      setUsername(json.username);
      setAdminPath(json.adminPath);
      setSecUsername(json.username);
      setSecAdminPath(json.adminPath);
      setLoginPass("");
      showToast("success", `Welcome back, ${json.username}.`);
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/cms/auth/logout", { method: "POST" });
    setAuthenticated(false);
    showToast("success", "Signed out cleanly.");
  };

  const uploadToAwsMedia = async (file: File, altText: string) => {
    const mime = (file.type || "").toLowerCase();
    const isImg = (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime);
    const isVid = (ALLOWED_VIDEO_MIME_TYPES as readonly string[]).includes(mime);
    if (!isImg && !isVid) {
      throw new Error(
        "Unsupported file type. Allowed: JPEG, PNG, WebP, AVIF images or MP4, WebM videos (SVG/HTML blocked)."
      );
    }
    const maxBytes = isImg ? MAX_IMAGE_UPLOAD_BYTES : MAX_VIDEO_UPLOAD_BYTES;
    if (file.size === 0) {
      throw new Error("Selected file is empty.");
    }
    if (file.size > maxBytes) {
      throw new Error(`File exceeds the ${isImg ? "10 MB" : "50 MB"} upload limit.`);
    }

    const fd = new FormData();
    fd.append("file", file);
    fd.append("altText", altText || file.name);
    const res = await fetch("/api/cms/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      throw new Error(json.error || "Upload failed");
    }
    return json as { optimizedUrl: string; asset: CmsMediaAsset };
  };

  const handleSaveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDish) return;
    const isEdit = Boolean(editingDish.id);
    const payload = {
      ...editingDish,
      dietaryTags: editingDish.dietaryTags || [],
    };
    const parsed = (isEdit ? cmsUpdateMenuItemSchema : cmsCreateMenuItemSchema).safeParse(payload);
    if (!parsed.success) {
      const errs = extractFieldErrors(parsed.error);
      setDishErrors(errs);
      showToast("error", Object.values(errs)[0] || "Please check dish fields.");
      return;
    }
    setDishErrors({});
    const res = await fetch("/api/cms/menu", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      if (json.fieldErrors) setDishErrors(json.fieldErrors);
      showToast("error", json.error || "Could not save dish.");
      return;
    }
    setEditingDish(null);
    setDishErrors({});
    const trNote =
      json.autoTranslated === "en->ko"
        ? " (Korean auto-translated)"
        : json.autoTranslated === "ko->en"
          ? " (English auto-translated)"
          : "";
    showToast("success", `${isEdit ? "Menu item updated." : "Menu item created."}${trNote}`);
    loadMenu();
    loadOverview();
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    const isEdit = Boolean(editingCategory.id);
    const parsed = (isEdit ? cmsUpdateCategorySchema : cmsCreateCategorySchema).safeParse(editingCategory);
    if (!parsed.success) {
      const errs = extractFieldErrors(parsed.error);
      setCatErrors(errs);
      showToast("error", Object.values(errs)[0] || "Please check category fields.");
      return;
    }
    setCatErrors({});
    const res = await fetch("/api/cms/categories", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      if (json.fieldErrors) setCatErrors(json.fieldErrors);
      showToast("error", json.error || "Could not save category.");
      return;
    }
    setEditingCategory(null);
    setCatErrors({});
    const trNote =
      json.autoTranslated === "en->ko"
        ? " (Korean auto-translated)"
        : json.autoTranslated === "ko->en"
          ? " (English auto-translated)"
          : "";
    showToast("success", `${isEdit ? "Category updated." : "Category added."}${trNote}`);
    loadCategories();
    loadOverview();
  };

  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlide) return;
    const isEdit = Boolean(editingSlide.id);
    const parsed = (isEdit ? cmsUpdateHeroSlideSchema : cmsCreateHeroSlideSchema).safeParse(editingSlide);
    if (!parsed.success) {
      const errs = extractFieldErrors(parsed.error);
      setSlideErrors(errs);
      showToast("error", Object.values(errs)[0] || "Please check slide fields.");
      return;
    }
    setSlideErrors({});
    const res = await fetch("/api/cms/hero", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      if (json.fieldErrors) setSlideErrors(json.fieldErrors);
      showToast("error", json.error || "Could not save hero slide.");
      return;
    }
    setEditingSlide(null);
    setSlideErrors({});
    const trNote =
      json.autoTranslated === "en->ko"
        ? " (Korean auto-translated)"
        : json.autoTranslated === "ko->en"
          ? " (English auto-translated)"
          : "";
    showToast("success", `${isEdit ? "Hero slide updated." : "Hero slide created."}${trNote}`);
    loadHero();
    loadOverview();
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview) return;
    const isEdit = Boolean(editingReview.id);
    const parsed = (isEdit ? cmsUpdateReviewSchema : cmsReviewSchema).safeParse(editingReview);
    if (!parsed.success) {
      const errs = extractFieldErrors(parsed.error);
      setReviewErrors(errs);
      showToast("error", Object.values(errs)[0] || "Please check review fields.");
      return;
    }
    setReviewErrors({});
    const res = await fetch("/api/cms/reviews", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      if (json.fieldErrors) setReviewErrors(json.fieldErrors);
      showToast("error", json.error || "Could not save review.");
      return;
    }
    setEditingReview(null);
    setReviewErrors({});
    showToast("success", isEdit ? "Guest review updated." : "Guest review added.");
    loadReviews();
    loadOverview();
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq) return;
    const isEdit = Boolean(editingFaq.id);
    const parsed = (isEdit ? cmsUpdateFaqSchema : cmsFaqSchema).safeParse(editingFaq);
    if (!parsed.success) {
      const errs = extractFieldErrors(parsed.error);
      setFaqErrors(errs);
      showToast("error", Object.values(errs)[0] || "Please check FAQ fields.");
      return;
    }
    setFaqErrors({});
    const res = await fetch("/api/cms/faqs", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      if (json.fieldErrors) setFaqErrors(json.fieldErrors);
      showToast("error", json.error || "Could not save FAQ.");
      return;
    }
    setEditingFaq(null);
    setFaqErrors({});
    showToast("success", isEdit ? "FAQ updated." : "FAQ created.");
    loadFaqs();
    loadOverview();
  };

  const handleSaveSite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteProfile) return;
    const parsed = cmsSiteProfileSchema.safeParse(siteProfile);
    if (!parsed.success) {
      const errs = extractFieldErrors(parsed.error);
      setSiteErrors(errs);
      showToast("error", Object.values(errs)[0] || "Please check site profile fields.");
      return;
    }
    setSiteErrors({});
    setSiteSaving(true);
    try {
      const res = await fetch("/api/cms/site", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        if (json.fieldErrors) setSiteErrors(json.fieldErrors);
        showToast("error", json.error || "Failed to update site profile.");
        return;
      }
      setSiteErrors({});
      showToast("success", "Restaurant profile, hours, social links, and video URLs updated.");
    } finally {
      setSiteSaving(false);
    }
  };

  const handleSaveSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = cmsSecuritySettingsSchema.safeParse({
      adminPath: secAdminPath,
      username: secUsername,
      newPassword: secNewPassword,
      currentPassword: secCurrentPassword,
    });
    if (!parsed.success) {
      const errs = extractFieldErrors(parsed.error);
      setSecErrors(errs);
      showToast("error", Object.values(errs)[0] || "Please check security fields.");
      return;
    }
    setSecErrors({});
    setSecSaving(true);
    try {
      const res = await fetch("/api/cms/auth/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        if (json.fieldErrors) setSecErrors(json.fieldErrors);
        showToast("error", json.error || "Failed to update admin access.");
        return;
      }
      setSecErrors({});
      setSecCurrentPassword("");
      setSecNewPassword("");
      setUsername(json.username);
      setAdminPath(json.adminPath);
      showToast(
        "success",
        `Admin access updated. CMS is now active at ${json.adminPath}.`
      );
      if (json.adminPath && window.location.pathname !== json.adminPath) {
        window.location.assign(json.adminPath);
      }
    } finally {
      setSecSaving(false);
    }
  };

  // Unauthenticated Login View (Tactile Soft UI)
  if (!authenticated) {
    return (
      <CmsLoginView
        adminPath={adminPath}
        username={loginUser}
        password={loginPass}
        busy={loginBusy}
        error={loginError}
        theme={theme}
        onToggleTheme={toggleTheme}
        onUsernameChange={setLoginUser}
        onPasswordChange={setLoginPass}
        onSubmit={handleLogin}
      />
    );
  }

  const activeNavItem = NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  const renderSidebarContent = (onClose?: () => void) => (
    <div className="neu-card flex h-full w-full flex-col overflow-hidden rounded-[30px]">
      {/* Pinned Top Brand Header */}
      <div className="shrink-0 px-5 pt-6 pb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="neu-inset-sm relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
              <div className="neu-raised-sm flex h-7 w-7 items-center justify-center rounded-full">
                <Fingerprint
                  className="h-3.5 w-3.5 text-[var(--neu-accent)]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-[0.14em] text-[var(--neu-text)] leading-none">
                DAMI STUDIO
              </p>
              <p className="mt-1 text-[11px] font-medium text-[var(--neu-text-muted)] truncate">
                Content Portal
              </p>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="neu-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--neu-text-secondary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="neu-inset-sm mt-4 flex items-center justify-between gap-2 rounded-full px-3.5 py-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--neu-text-muted)]">
            Route
          </span>
          <code className="font-mono text-[11px] font-semibold text-[var(--neu-accent)] truncate">
            {adminPath}
          </code>
        </div>
      </div>

      <div className="neu-divider mx-5" />

      {/* Scrollable Navigation Links */}
      <nav
        aria-label="CMS Sections"
        className="min-h-0 flex-1 overflow-y-auto px-3.5 py-4 space-y-1.5"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => {
                setActiveTab(item.id);
                onClose?.();
              }}
              className={`group relative flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-[13px] transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neu-accent)] ${
                active
                  ? "neu-inset-sm font-semibold text-[var(--neu-text)]"
                  : "font-medium text-[var(--neu-text-secondary)] neu-nav-hover hover:text-[var(--neu-text)]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute left-1.5 h-5 w-1 rounded-full transition-opacity duration-200 ${
                  active ? "bg-[var(--neu-accent)] opacity-100" : "opacity-0"
                }`}
              />
              <Icon
                className={`h-4 w-4 shrink-0 transition-colors ${
                  active
                    ? "text-[var(--neu-accent)]"
                    : "text-[var(--neu-text-muted)] group-hover:text-[var(--neu-accent)]"
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Pinned Bottom Utility Footer */}
      <div className="shrink-0 space-y-3 border-t border-[var(--neu-shadow-subtle-dark)]/25 px-4 py-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--neu-text-muted)]">
              Signed in as
            </p>
            <p className="truncate text-xs font-semibold text-[var(--neu-text)]">
              {username}
            </p>
          </div>
          <NeuThemeSwitch theme={theme} onToggle={toggleTheme} />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="neu-btn inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[var(--neu-text)]"
          >
            <span>Live Site</span>
            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="neu-btn inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[var(--neu-danger)] hover:text-[var(--neu-danger)]"
          >
            <LogOut className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div
      data-neu-theme={theme}
      className="dami-neu min-h-dvh bg-[var(--neu-bg)] text-[var(--neu-text)] transition-colors duration-300"
    >
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`neu-raised fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full px-5 py-3 text-xs font-semibold sm:text-sm ${
            toast.type === "success"
              ? "text-[var(--neu-success)]"
              : "text-[var(--neu-danger)]"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span className="text-[var(--neu-text)]">{toast.message}</span>
        </div>
      )}

      {/* Native <dialog> Confirmation Modal (Modern Web Guidance: dialog) */}
      <dialog
        ref={confirmDialogRef}
        aria-labelledby="cms-confirm-title"
        onCancel={(e) => {
          e.preventDefault();
          setConfirmAction(null);
        }}
        onClose={() => setConfirmAction(null)}
        className="neu-card-lg m-auto w-[calc(100%-2rem)] max-w-md bg-[var(--neu-surface)] p-7 text-[var(--neu-text)]"
      >
        {confirmAction && (
          <div>
            <h3
              id="cms-confirm-title"
              className="text-xl font-bold tracking-tight text-[var(--neu-text)]"
            >
              {confirmAction.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--neu-text-secondary)]">
              {confirmAction.message}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                autoFocus
                onClick={() => setConfirmAction(null)}
              >
                Cancel
              </Button>
              <Button
                variant="default"
                onClick={async () => {
                  await confirmAction.onConfirm();
                  setConfirmAction(null);
                }}
              >
                Confirm Delete
              </Button>
            </div>
          </div>
        )}
      </dialog>

      {/* Quick EN ↔ KO Translator Dialog */}
      <CmsQuickTranslatorDialog
        open={translatorOpen}
        onClose={() => setTranslatorOpen(false)}
        onCopied={() => showToast("success", "Translation copied.")}
      />

      {/* Fixed Desktop Sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-[284px] p-4">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 bg-[var(--neu-bg)]/90 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileNavOpen}
            className="neu-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
          >
            <Menu className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--neu-accent)] leading-none">
              Dami Studio
            </p>
            <p className="mt-0.5 truncate text-sm font-bold text-[var(--neu-text)]">
              {activeNavItem.label}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTranslatorOpen(true)}
            aria-label="Open EN to KO translator"
            className="neu-btn inline-flex h-9 items-center gap-1 rounded-full px-3 text-[11px] font-semibold"
          >
            <Languages className="h-3.5 w-3.5 text-[var(--neu-accent)]" aria-hidden="true" />
            <span>EN↔KO</span>
          </button>
          <NeuThemeSwitch theme={theme} onToggle={toggleTheme} />
        </div>
      </header>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            aria-hidden="true"
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
          />
          <aside
            aria-label="Mobile CMS navigation"
            className="relative z-10 flex h-full w-[290px] max-w-[85vw] p-3"
          >
            {renderSidebarContent(() => setMobileNavOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Area (offset by fixed sidebar on desktop) */}
      <div className="min-h-dvh lg:pl-[284px]">
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8 space-y-6">
          {/* Compact Desktop Top Status Strip */}
          <div className="hidden lg:flex items-center justify-between gap-4 px-1 pb-1">
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--neu-accent)]" aria-hidden="true" />
              <span className="text-sm font-semibold text-[var(--neu-text)]">
                {activeNavItem.label}
              </span>
              <span className="neu-inset-sm rounded-full px-3 py-1 text-[11px] font-mono font-medium text-[var(--neu-text-muted)]">
                {adminPath}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setTranslatorOpen(true)}
                className="neu-btn inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-[var(--neu-text)]"
              >
                <Languages className="h-3.5 w-3.5 text-[var(--neu-accent)]" aria-hidden="true" />
                EN ↔ KO Translator
              </button>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="neu-btn inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-[var(--neu-text)]"
              >
                View Live Site
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
          {/* 1. OVERVIEW */}
          {activeTab === "overview" && (
            <section className="space-y-6">
              <div className="neu-card p-6 sm:p-7">
                <h1 className="text-3xl font-bold tracking-tight text-[var(--neu-text)]">
                  Restaurant Content Studio
                </h1>
                <p className="mt-1 text-sm text-[var(--neu-text-secondary)]">
                  Manage Dami&apos;s menu dishes, categories, hero reels, reservations,
                  reviews, FAQs, AWS S3 media, and hidden CMS URL from one clear workspace.
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                  {[
                    { label: "Menu Dishes", value: overview?.counts.menuItemsCount ?? "—" },
                    { label: "Categories", value: overview?.counts.categoriesCount ?? "—" },
                    { label: "Active Slides", value: overview?.counts.heroSlidesCount ?? "—" },
                    { label: "Reservations", value: overview?.counts.reservationsCount ?? "—" },
                    { label: "Media Assets", value: overview?.counts.mediaAssetsCount ?? "—" },
                  ].map((stat) => (
                    <div key={stat.label} className="neu-inset-sm rounded-[22px] p-4">
                      <p className="text-xs text-[var(--neu-text-muted)]">{stat.label}</p>
                      <p className="mt-1 text-2xl font-bold tracking-tight text-[var(--neu-text)] tabular-nums">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Button
                    onClick={() => {
                      setActiveTab("menu");
                      setEditingDish({
                        categoryId: allCategories[0]?.id || 1,
                        slug: "",
                        name: "",
                        nameKo: "",
                        description: "",
                        priceRon: 58,
                        weightGrams: 350,
                        spiceLevel: 0,
                        dietaryTags: [],
                        isSignature: false,
                        isAvailable: true,
                        sortOrder: 25,
                      });
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    Add New Dish
                  </Button>
                  <Button variant="outline" onClick={() => setActiveTab("reservations")}>
                    View Reservations
                  </Button>
                  <Button variant="outline" onClick={() => setActiveTab("security")}>
                    Admin Path &amp; Password
                  </Button>
                </div>
              </div>

              <div className="neu-card p-6 sm:p-7">
                <h2 className="text-lg font-bold tracking-tight text-[var(--neu-text)] text-[var(--neu-text)]">
                  Recent Table Reservations
                </h2>
                {!overview?.recentReservations?.length ? (
                  <p className="mt-3 text-sm text-[var(--neu-text-muted)]">
                    No reservations booked yet. Bookings from the website appear here instantly.
                  </p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[var(--neu-shadow-subtle-dark)]/30 text-[11px] font-semibold uppercase tracking-wider text-[var(--neu-text-muted)]">
                        <tr>
                          <th className="py-2 pr-4">Code</th>
                          <th className="py-2 pr-4">Guest</th>
                          <th className="py-2 pr-4">Date &amp; Time</th>
                          <th className="py-2 pr-4">Party</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--neu-shadow-subtle-dark)]/20">
                        {overview.recentReservations.map((r) => (
                          <tr key={r.id}>
                            <td className="py-2.5 pr-4 font-mono text-xs font-semibold">{r.confirmationCode}</td>
                            <td className="py-2.5 pr-4">{r.guestName}</td>
                            <td className="py-2.5 pr-4 tabular-nums">
                              {r.reservationDate} · {r.reservationTime}
                            </td>
                            <td className="py-2.5 pr-4">{r.partySize} guests</td>
                            <td className="py-2.5">
                              <Badge variant="gold">{r.status}</Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* 2. MENU ITEMS */}
          {activeTab === "menu" && (
            <section className="neu-card p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-[var(--neu-text)]">
                    Menu Items
                  </h2>
                  <p className="text-xs text-[var(--neu-text-muted)]">
                    Add, edit, or hide dishes. Changes immediately update the public menu and search schema.
                  </p>
                </div>
                <Button
                  onClick={() =>
                    setEditingDish({
                      categoryId: allCategories[0]?.id || 1,
                      slug: "",
                      name: "",
                      nameKo: "",
                      description: "",
                      priceRon: 58,
                      weightGrams: 350,
                      spiceLevel: 0,
                      dietaryTags: [],
                      isSignature: false,
                      isAvailable: true,
                      sortOrder: 25,
                    })
                  }
                >
                  <Plus className="h-4 w-4" />
                  Add Dish
                </Button>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--neu-text-muted)]" />
                  <Input
                    type="search"
                    value={menuQ}
                    onChange={(e) => {
                      setMenuQ(e.target.value);
                      setMenuPage(1);
                    }}
                    placeholder="Search dish name, Hangul, slug..."
                    className="pl-9"
                  />
                </div>
                <Select
                  value={menuCatFilter}
                  onChange={(e) => {
                    setMenuCatFilter(e.target.value);
                    setMenuPage(1);
                  }}
                >
                  <option value="all">All Categories</option>
                  {allCategories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </Select>
                <Select
                  value={menuDietFilter}
                  onChange={(e) => {
                    setMenuDietFilter(e.target.value);
                    setMenuPage(1);
                  }}
                >
                  <option value="all">All Dietary</option>
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Vegan">Vegan</option>
                  <option value="Gluten-Free">Gluten-Free</option>
                </Select>
                <Select
                  value={menuSigFilter}
                  onChange={(e) => {
                    setMenuSigFilter(e.target.value);
                    setMenuPage(1);
                  }}
                >
                  <option value="all">All Dishes</option>
                  <option value="true">Signature Only</option>
                  <option value="false">Standard Only</option>
                </Select>
                <Select
                  value={menuAvailFilter}
                  onChange={(e) => {
                    setMenuAvailFilter(e.target.value);
                    setMenuPage(1);
                  }}
                >
                  <option value="all">All Status</option>
                  <option value="true">Active Only</option>
                  <option value="false">Hidden Only</option>
                </Select>
              </div>

              {/* Edit/Create Dish Form */}
              {editingDish && (
                <form
                  onSubmit={handleSaveDish}
                  noValidate
                  className="neu-inset rounded-[24px] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold tracking-tight text-[var(--neu-text)]">
                      {editingDish.id ? `Edit Dish: ${editingDish.name}` : "Create New Dish"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDish(null);
                        setDishErrors({});
                      }}
                      className="text-[var(--neu-text-muted)] hover:text-[var(--neu-text)] cursor-pointer"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  <FormErrorBanner errors={dishErrors} />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <BilingualFieldPair
                      englishLabel="Dish Name (English)"
                      koreanLabel="Korean Hangul Name"
                      englishPlaceholder="e.g. Haemul Pajeon"
                      koreanPlaceholder="e.g. 해물파전"
                      englishValue={editingDish.name || ""}
                      koreanValue={editingDish.nameKo || ""}
                      onEnglishChange={(name) =>
                        setEditingDish((prev) => ({
                          ...prev,
                          name,
                          slug: prev?.id ? prev.slug : slugify(name),
                        }))
                      }
                      onKoreanChange={(nameKo) =>
                        setEditingDish((prev) => ({ ...prev, nameKo }))
                      }
                      onAutoFilled={(english) =>
                        setEditingDish((prev) =>
                          prev && !prev.id && !prev.slug
                            ? { ...prev, slug: slugify(english) }
                            : prev
                        )
                      }
                      onError={(msg) => showToast("error", msg)}
                    />
                    <div>
                      <label className="block text-xs font-semibold text-[var(--neu-text)]">URL Slug (auto-generated if blank)</label>
                      <Input
                        value={editingDish.slug || ""}
                        onChange={(e) =>
                          setEditingDish((prev) => ({ ...prev, slug: slugify(e.target.value) }))
                        }
                        placeholder="haemul-pajeon"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--neu-text)]">Category *</label>
                      <Select
                        value={String(editingDish.categoryId || "")}
                        onChange={(e) =>
                          setEditingDish((prev) => ({ ...prev, categoryId: Number(e.target.value) }))
                        }
                        className="mt-1"
                      >
                        {allCategories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--neu-text)]">Price (RON) *</label>
                      <Input
                        type="number"
                        step="0.5"
                        required
                        value={editingDish.priceRon ?? 58}
                        onChange={(e) =>
                          setEditingDish((prev) => ({ ...prev, priceRon: Number(e.target.value) }))
                        }
                        className="mt-1"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--neu-text)]">Weight (g)</label>
                        <Input
                          type="number"
                          value={editingDish.weightGrams ?? ""}
                          onChange={(e) =>
                            setEditingDish((prev) => ({
                              ...prev,
                              weightGrams: e.target.value ? Number(e.target.value) : null,
                            }))
                          }
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--neu-text)]">Spice (0–3)</label>
                        <Select
                          value={String(editingDish.spiceLevel ?? 0)}
                          onChange={(e) =>
                            setEditingDish((prev) => ({ ...prev, spiceLevel: Number(e.target.value) }))
                          }
                          className="mt-1"
                        >
                          <option value="0">0 — None</option>
                          <option value="1">1 — Mild</option>
                          <option value="2">2 — Medium</option>
                          <option value="3">3 — Hot</option>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--neu-text)]">Description *</label>
                    <Textarea
                      required
                      value={editingDish.description || ""}
                      onChange={(e) =>
                        setEditingDish((prev) => ({ ...prev, description: e.target.value }))
                      }
                      className="mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--neu-text)]">
                        Dietary Tags (comma-separated)
                      </label>
                      <Input
                        value={(editingDish.dietaryTags || []).join(", ")}
                        onChange={(e) =>
                          setEditingDish((prev) => ({
                            ...prev,
                            dietaryTags: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }))
                        }
                        placeholder="Vegetarian Option, Gluten-Free"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--neu-text)]">
                        Image URL (or upload below)
                      </label>
                      <div className="mt-1 flex gap-2">
                        <Input
                          value={editingDish.imageUrl || ""}
                          onChange={(e) =>
                            setEditingDish((prev) => ({ ...prev, imageUrl: e.target.value }))
                          }
                          placeholder="https://d2ingrwsiy1sc2.cloudfront.net/dami/..."
                        />
                        <label className="neu-btn inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-semibold">
                          <Upload className="h-3.5 w-3.5" />
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const res = await uploadToAwsMedia(file, editingDish.name || file.name);
                                setEditingDish((prev) => ({
                                  ...prev,
                                  imageUrl: res.optimizedUrl,
                                  storageKey: res.asset.storageKey,
                                  imageAlt: res.asset.altText,
                                }));
                                showToast("success", "Image uploaded to AWS S3 & CloudFront.");
                              } catch (err) {
                                showToast("error", err instanceof Error ? err.message : "Upload failed");
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 text-sm">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox" className="h-4 w-4 rounded accent-[var(--neu-accent)] cursor-pointer"
                        checked={Boolean(editingDish.isSignature)}
                        onChange={(e) =>
                          setEditingDish((prev) => ({ ...prev, isSignature: e.target.checked }))
                        }
                      />
                      Signature Dish (Homepage Showcase)
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox" className="h-4 w-4 rounded accent-[var(--neu-accent)] cursor-pointer"
                        checked={editingDish.isAvailable !== false}
                        onChange={(e) =>
                          setEditingDish((prev) => ({ ...prev, isAvailable: e.target.checked }))
                        }
                      />
                      Available on Menu
                    </label>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={() => setEditingDish(null)}>
                      Cancel
                    </Button>
                    <Button type="submit">Save Dish</Button>
                  </div>
                </form>
              )}

              {/* Dishes Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--neu-shadow-subtle-dark)]/30 text-[11px] font-semibold uppercase tracking-wider text-[var(--neu-text-muted)]">
                    <tr>
                      <th className="py-2 pr-3">Dish</th>
                      <th className="py-2 pr-3">Category</th>
                      <th className="py-2 pr-3">Price</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--neu-shadow-subtle-dark)]/20">
                    {menuItems.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 pr-3">
                          <div className="font-semibold text-[var(--neu-text)]">{item.name}</div>
                          <div className="text-xs text-[var(--neu-accent)]">{item.nameKo}</div>
                        </td>
                        <td className="py-3 pr-3 text-xs text-[var(--neu-text-secondary)]">{item.categoryName}</td>
                        <td className="py-3 pr-3 font-semibold tabular-nums">{item.priceRon} lei</td>
                        <td className="py-3 pr-3">
                          <div className="flex flex-wrap gap-1">
                            {item.isSignature && (
                              <Badge variant="gold" className="gap-1">
                                <Sparkles className="h-3 w-3" />
                                Signature
                              </Badge>
                            )}
                            <Badge variant={item.isAvailable ? "outline" : "crimson"}>
                              {item.isAvailable ? "Active" : "Hidden"}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => setEditingDish(item)}
                            className="neu-btn inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                title: "Delete Dish",
                                message: `Remove "${item.name}" from the menu permanently?`,
                                onConfirm: async () => {
                                  const res = await fetch(`/api/cms/menu?id=${item.id}`, {
                                    method: "DELETE",
                                  });
                                  if (res.ok) {
                                    showToast("success", `"${item.name}" deleted.`);
                                    loadMenu();
                                    loadOverview();
                                  }
                                },
                              })
                            }
                            className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold text-[var(--neu-danger)] hover:bg-[var(--neu-danger-soft)] transition-colors cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                page={menuPage}
                totalPages={menuPages}
                total={menuTotal}
                limit={8}
                onPageChange={setMenuPage}
              />
            </section>
          )}

          {/* 3. CATEGORIES */}
          {activeTab === "categories" && (
            <section className="neu-card p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-[var(--neu-text)]">
                    Menu Categories
                  </h2>
                  <p className="text-xs text-[var(--neu-text-muted)]">
                    Control category order, Hangul subtitles, and visibility on the public menu.
                  </p>
                </div>
                <Button
                  onClick={() =>
                    setEditingCategory({
                      slug: "",
                      name: "",
                      nameKo: "",
                      description: "",
                      sortOrder: 8,
                      isActive: true,
                    })
                  }
                >
                  <Plus className="h-4 w-4" />
                  Add Category
                </Button>
              </div>

              <div className="relative max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--neu-text-muted)]" />
                <Input
                  type="search"
                  value={catQ}
                  onChange={(e) => {
                    setCatQ(e.target.value);
                    setCatPage(1);
                  }}
                  placeholder="Filter categories..."
                  className="pl-9"
                />
              </div>

              {editingCategory && (
                <form
                  onSubmit={handleSaveCategory}
                  noValidate
                  className="neu-inset rounded-[24px] p-5 sm:p-6 space-y-4"
                >
                  <h3 className="text-lg font-bold tracking-tight text-[var(--neu-text)]">
                    {editingCategory.id ? `Edit Category: ${editingCategory.name}` : "New Category"}
                  </h3>
                  <FormErrorBanner errors={catErrors} />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <BilingualFieldPair
                      englishLabel="Category Name (English)"
                      koreanLabel="Korean Name"
                      englishPlaceholder="e.g. Soups & Stews"
                      koreanPlaceholder="e.g. 국 & 찌개"
                      englishValue={editingCategory.name || ""}
                      koreanValue={editingCategory.nameKo || ""}
                      onEnglishChange={(name) =>
                        setEditingCategory((prev) => ({
                          ...prev,
                          name,
                          slug: prev?.id ? prev.slug : slugify(name),
                        }))
                      }
                      onKoreanChange={(nameKo) =>
                        setEditingCategory((prev) => ({ ...prev, nameKo }))
                      }
                      onAutoFilled={(english) =>
                        setEditingCategory((prev) =>
                          prev && !prev.id && !prev.slug
                            ? { ...prev, slug: slugify(english) }
                            : prev
                        )
                      }
                      onError={(msg) => showToast("error", msg)}
                    />
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold">Slug (auto-generated if blank)</label>
                      <Input
                        value={editingCategory.slug || ""}
                        onChange={(e) =>
                          setEditingCategory((prev) => ({ ...prev, slug: slugify(e.target.value) }))
                        }
                        placeholder="soups-stews"
                        className="mt-1"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                    <div className="sm:col-span-3">
                      <label className="block text-xs font-semibold">Description</label>
                      <Input
                        value={editingCategory.description || ""}
                        onChange={(e) =>
                          setEditingCategory((prev) => ({ ...prev, description: e.target.value }))
                        }
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Sort Order</label>
                      <Input
                        type="number"
                        value={editingCategory.sortOrder ?? 1}
                        onChange={(e) =>
                          setEditingCategory((prev) => ({
                            ...prev,
                            sortOrder: Number(e.target.value),
                          }))
                        }
                        className="mt-1"
                      />
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox" className="h-4 w-4 rounded accent-[var(--neu-accent)] cursor-pointer"
                      checked={editingCategory.isActive !== false}
                      onChange={(e) =>
                        setEditingCategory((prev) => ({ ...prev, isActive: e.target.checked }))
                      }
                    />
                    Active on public menu
                  </label>
                  <div className="flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={() => setEditingCategory(null)}>
                      Cancel
                    </Button>
                    <Button type="submit">Save Category</Button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--neu-shadow-subtle-dark)]/30 text-[11px] font-semibold uppercase tracking-wider text-[var(--neu-text-muted)]">
                    <tr>
                      <th className="py-2 pr-3">Order</th>
                      <th className="py-2 pr-3">Category</th>
                      <th className="py-2 pr-3">Dishes</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--neu-shadow-subtle-dark)]/20">
                    {categories.map((cat) => (
                      <tr key={cat.id}>
                        <td className="py-3 pr-3 tabular-nums">{cat.sortOrder}</td>
                        <td className="py-3 pr-3">
                          <div className="font-semibold">{cat.name}</div>
                          <div className="text-xs text-[var(--neu-accent)]">{cat.nameKo}</div>
                        </td>
                        <td className="py-3 pr-3 tabular-nums">{cat.itemCount ?? 0}</td>
                        <td className="py-3 pr-3">
                          <Badge variant={cat.isActive ? "gold" : "outline"}>
                            {cat.isActive ? "Active" : "Hidden"}
                          </Badge>
                        </td>
                        <td className="py-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => setEditingCategory(cat)}
                            className="neu-btn inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                title: "Delete Category",
                                message: `Delete "${cat.name}" and any linked dishes?`,
                                onConfirm: async () => {
                                  const res = await fetch(`/api/cms/categories?id=${cat.id}`, {
                                    method: "DELETE",
                                  });
                                  if (res.ok) {
                                    showToast("success", "Category deleted.");
                                    loadCategories();
                                  }
                                },
                              })
                            }
                            className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold text-[var(--neu-danger)] hover:bg-[var(--neu-danger-soft)] transition-colors cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                page={catPage}
                totalPages={catPages}
                total={catTotal}
                limit={8}
                onPageChange={setCatPage}
              />
            </section>
          )}

          {/* 4. HERO SLIDES & VIDEOS */}
          {activeTab === "hero" && (
            <section className="neu-card p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-[var(--neu-text)]">
                    Hero Slides &amp; Cinematic Reels
                  </h2>
                  <p className="text-xs text-[var(--neu-text-muted)]">
                    Configure homepage hero headlines, background images, and MP4 cinema reels.
                  </p>
                </div>
                <Button
                  onClick={() =>
                    setEditingSlide({
                      slug: "",
                      eyebrowKo: "",
                      title: "",
                      subtitle: "Dorobanți, Bucharest",
                      description: "",
                      ctaLabel: "Explore Menu",
                      ctaHref: "/menu",
                      imageUrl: "/images/hero-bibimbap.jpg",
                      imageAlt: "Dami Korean Kitchen & Sushi",
                      videoUrl: "/videos/dami-hero-cinematic.mp4",
                      posterUrl: "/images/videos/poster-hero.jpg",
                      sortOrder: 4,
                      isActive: true,
                    })
                  }
                >
                  <Plus className="h-4 w-4" />
                  Add Slide
                </Button>
              </div>

              {editingSlide && (
                <form
                  onSubmit={handleSaveSlide}
                  noValidate
                  className="neu-inset rounded-[24px] p-5 sm:p-6 space-y-4"
                >
                  <h3 className="text-lg font-bold tracking-tight text-[var(--neu-text)]">
                    {editingSlide.id ? `Edit Slide: ${editingSlide.title}` : "Create Hero Slide"}
                  </h3>
                  <FormErrorBanner errors={slideErrors} />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <BilingualFieldPair
                      englishLabel="Slide Title (English)"
                      koreanLabel="Korean Eyebrow"
                      englishPlaceholder="e.g. Signature Korean BBQ"
                      koreanPlaceholder="e.g. 시그니처 코리안 바비큐"
                      englishValue={editingSlide.title || ""}
                      koreanValue={editingSlide.eyebrowKo || ""}
                      onEnglishChange={(title) =>
                        setEditingSlide((prev) => ({
                          ...prev,
                          title,
                          slug: prev?.id ? prev.slug : slugify(title),
                        }))
                      }
                      onKoreanChange={(eyebrowKo) =>
                        setEditingSlide((prev) => ({ ...prev, eyebrowKo }))
                      }
                      onAutoFilled={(english) =>
                        setEditingSlide((prev) =>
                          prev && !prev.id && !prev.slug
                            ? { ...prev, slug: slugify(english) }
                            : prev
                        )
                      }
                      onError={(msg) => showToast("error", msg)}
                    />
                    <div>
                      <label className="block text-xs font-semibold">Slug (auto-generated if blank)</label>
                      <Input
                        value={editingSlide.slug || ""}
                        onChange={(e) =>
                          setEditingSlide((prev) => ({ ...prev, slug: slugify(e.target.value) }))
                        }
                        placeholder="signature-korean-bbq"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">CTA Label &amp; Link *</label>
                      <div className="mt-1 grid grid-cols-2 gap-2">
                        <Input
                          required
                          value={editingSlide.ctaLabel || ""}
                          onChange={(e) =>
                            setEditingSlide((prev) => ({ ...prev, ctaLabel: e.target.value }))
                          }
                          placeholder="Explore Menu"
                        />
                        <Input
                          required
                          value={editingSlide.ctaHref || ""}
                          onChange={(e) =>
                            setEditingSlide((prev) => ({ ...prev, ctaHref: e.target.value }))
                          }
                          placeholder="/menu"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Image URL *</label>
                      <div className="mt-1 flex gap-2">
                        <Input
                          required
                          value={editingSlide.imageUrl || ""}
                          onChange={(e) =>
                            setEditingSlide((prev) => ({ ...prev, imageUrl: e.target.value }))
                          }
                        />
                        <label className="neu-btn inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-semibold">
                          <Upload className="h-3.5 w-3.5" />
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const res = await uploadToAwsMedia(file, editingSlide.title || file.name);
                                setEditingSlide((prev) => ({
                                  ...prev,
                                  imageUrl: res.optimizedUrl,
                                  storageKey: res.asset.storageKey,
                                  imageAlt: res.asset.altText,
                                }));
                                showToast("success", "Slide image uploaded to AWS S3 & CloudFront.");
                              } catch (err) {
                                showToast("error", err instanceof Error ? err.message : "Upload failed");
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">MP4 Video URL</label>
                      <Input
                        value={editingSlide.videoUrl || ""}
                        onChange={(e) =>
                          setEditingSlide((prev) => ({ ...prev, videoUrl: e.target.value }))
                        }
                        placeholder="/videos/dami-hero-cinematic.mp4"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Subtitle</label>
                      <Input
                        value={editingSlide.subtitle || ""}
                        onChange={(e) =>
                          setEditingSlide((prev) => ({ ...prev, subtitle: e.target.value }))
                        }
                        placeholder="Dorobanți, Bucharest"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Video Poster URL</label>
                      <Input
                        value={editingSlide.posterUrl || ""}
                        onChange={(e) =>
                          setEditingSlide((prev) => ({ ...prev, posterUrl: e.target.value }))
                        }
                        placeholder="/images/videos/poster-hero.jpg"
                        className="mt-1"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3 items-end">
                      <div>
                        <label className="block text-xs font-semibold">Sort Order</label>
                        <Input
                          type="number"
                          value={editingSlide.sortOrder ?? 1}
                          onChange={(e) =>
                            setEditingSlide((prev) => ({
                              ...prev,
                              sortOrder: Number(e.target.value),
                            }))
                          }
                          className="mt-1"
                        />
                      </div>
                      <label className="inline-flex items-center gap-2 text-sm pb-2 cursor-pointer">
                        <input
                          type="checkbox" className="h-4 w-4 rounded accent-[var(--neu-accent)] cursor-pointer"
                          checked={editingSlide.isActive !== false}
                          onChange={(e) =>
                            setEditingSlide((prev) => ({ ...prev, isActive: e.target.checked }))
                          }
                        />
                        Active Slide
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Description *</label>
                    <Textarea
                      required
                      value={editingSlide.description || ""}
                      onChange={(e) =>
                        setEditingSlide((prev) => ({ ...prev, description: e.target.value }))
                      }
                      className="mt-1"
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={() => setEditingSlide(null)}>
                      Cancel
                    </Button>
                    <Button type="submit">Save Slide</Button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {heroSlides.map((slide) => (
                  <div
                    key={slide.id}
                    className="neu-raised-sm flex flex-col gap-4 rounded-[22px] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={slide.imageUrl}
                        alt={slide.imageAlt}
                        className="h-16 w-28 rounded-xl object-cover shadow-sm"
                      />
                      <div>
                        <p className="text-xs text-[var(--neu-accent)]">{slide.eyebrowKo}</p>
                        <h3 className="text-base font-bold text-[var(--neu-text)]">
                          {slide.title}
                        </h3>
                        <p className="text-xs text-[var(--neu-text-muted)]">
                          Video: {slide.videoUrl || "Image only"} · Order #{slide.sortOrder}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button variant="outline" size="sm" onClick={() => setEditingSlide(slide)}>
                        Edit
                      </Button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            title: "Delete Hero Slide",
                            message: `Delete hero slide "${slide.title}"?`,
                            onConfirm: async () => {
                              const res = await fetch(`/api/cms/hero?id=${slide.id}`, {
                                method: "DELETE",
                              });
                              if (res.ok) {
                                showToast("success", "Slide deleted.");
                                loadHero();
                              }
                            },
                          })
                        }
                        className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold text-[var(--neu-danger)] hover:bg-[var(--neu-danger-soft)] transition-colors cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 5. RESERVATIONS */}
          {activeTab === "reservations" && (
            <section className="neu-card p-6 sm:p-7 space-y-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[var(--neu-text)]">
                  Guest Reservations
                </h2>
                <p className="text-xs text-[var(--neu-text-muted)]">
                  Filter bookings by status, date, or confirmation code and update seating status.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--neu-text-muted)]" />
                  <Input
                    type="search"
                    value={resQ}
                    onChange={(e) => {
                      setResQ(e.target.value);
                      setResPage(1);
                    }}
                    placeholder="Search guest or code..."
                    className="pl-9"
                  />
                </div>
                <Select
                  value={resStatus}
                  onChange={(e) => {
                    setResStatus(e.target.value);
                    setResPage(1);
                  }}
                >
                  <option value="all">All Statuses</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="seated">Seated</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </Select>
                <Input
                  type="date"
                  value={resDate}
                  onChange={(e) => {
                    setResDate(e.target.value);
                    setResPage(1);
                  }}
                />
              </div>

              {reservations.length === 0 ? (
                <div className="neu-inset-sm rounded-[22px] py-10 text-center text-sm text-[var(--neu-text-secondary)]">
                  {resQ || resStatus !== "all" || resDate
                    ? "No reservations match your current filters."
                    : "No table reservations yet. Bookings from the website will appear here."}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[var(--neu-shadow-subtle-dark)]/30 text-[11px] font-semibold uppercase tracking-wider text-[var(--neu-text-muted)]">
                      <tr>
                        <th className="py-2 pr-3">Code</th>
                        <th className="py-2 pr-3">Guest &amp; Contact</th>
                        <th className="py-2 pr-3">Date / Time</th>
                        <th className="py-2 pr-3">Party / Area</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2 text-right">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--neu-shadow-subtle-dark)]/20">
                      {reservations.map((r) => (
                        <tr key={r.id}>
                          <td className="py-3 pr-3 font-mono text-xs font-bold">{r.confirmationCode}</td>
                          <td className="py-3 pr-3">
                            <div className="font-semibold">{r.guestName}</div>
                            <div className="text-xs text-[var(--neu-text-muted)]">
                              {r.guestPhone} · {r.guestEmail}
                            </div>
                          </td>
                          <td className="py-3 pr-3 tabular-nums">
                            {r.reservationDate} · {r.reservationTime}
                          </td>
                          <td className="py-3 pr-3 text-xs">
                            {r.partySize} guests · {r.seatingPreference}
                          </td>
                          <td className="py-3 pr-3">
                            <Select
                              value={r.status}
                              onChange={async (e) => {
                                const nextStatus = e.target.value;
                                const res = await fetch("/api/cms/reservations", {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ id: r.id, status: nextStatus }),
                                });
                                if (res.ok) {
                                  showToast("success", `Updated ${r.confirmationCode} to ${nextStatus}.`);
                                  loadReservations();
                                }
                              }}
                              className="h-8 text-xs w-32"
                            >
                              <option value="confirmed">confirmed</option>
                              <option value="seated">seated</option>
                              <option value="completed">completed</option>
                              <option value="cancelled">cancelled</option>
                            </Select>
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmAction({
                                  title: "Delete Reservation",
                                  message: `Delete reservation ${r.confirmationCode} for ${r.guestName}?`,
                                  onConfirm: async () => {
                                    const res = await fetch(`/api/cms/reservations?id=${r.id}`, {
                                      method: "DELETE",
                                    });
                                    if (res.ok) {
                                      showToast("success", "Reservation removed.");
                                      loadReservations();
                                    }
                                  },
                                })
                              }
                              className="text-[var(--neu-danger)] hover:opacity-80 cursor-pointer"
                              aria-label={`Delete ${r.confirmationCode}`}
                            >
                              <Trash2 className="h-4 w-4 inline" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <PaginationBar
                page={resPage}
                totalPages={resPages}
                total={resTotal}
                limit={8}
                onPageChange={setResPage}
              />
            </section>
          )}

          {/* 6. REVIEWS & FAQS */}
          {activeTab === "reviews-faqs" && (
            <div className="space-y-6">
              {/* Guest Reviews */}
              <section className="neu-card p-6 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-[var(--neu-text)]">
                      Guest Reviews
                    </h2>
                    <p className="text-xs text-[var(--neu-text-muted)]">
                      Highlighted testimonials shown on the homepage.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() =>
                      setEditingReview({
                        authorName: "",
                        source: "Google Maps",
                        rating: 5,
                        quote: "",
                        visitType: "Dinner • Dorobanți",
                        isFeatured: true,
                        sortOrder: 5,
                      })
                    }
                  >
                    <Plus className="h-4 w-4" />
                    Add Review
                  </Button>
                </div>

                <Input
                  type="search"
                  value={revQ}
                  onChange={(e) => {
                    setRevQ(e.target.value);
                    setRevPage(1);
                  }}
                  placeholder="Filter reviews..."
                  className="max-w-xs"
                />

                {editingReview && (
                  <form
                    onSubmit={handleSaveReview}
                    noValidate
                    className="neu-inset rounded-[24px] p-5 space-y-3.5"
                  >
                    <FormErrorBanner errors={reviewErrors} />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <Input
                        required
                        placeholder="Author Name"
                        value={editingReview.authorName || ""}
                        onChange={(e) =>
                          setEditingReview((p) => ({ ...p, authorName: e.target.value }))
                        }
                      />
                      <Input
                        placeholder="Visit Type (e.g. Lunch Special)"
                        value={editingReview.visitType || ""}
                        onChange={(e) =>
                          setEditingReview((p) => ({ ...p, visitType: e.target.value }))
                        }
                      />
                      <Select
                        value={String(editingReview.rating ?? 5)}
                        onChange={(e) =>
                          setEditingReview((p) => ({ ...p, rating: Number(e.target.value) }))
                        }
                      >
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                      </Select>
                    </div>
                    <Textarea
                      required
                      placeholder="Guest quote..."
                      value={editingReview.quote || ""}
                      onChange={(e) =>
                        setEditingReview((p) => ({ ...p, quote: e.target.value }))
                      }
                    />
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => setEditingReview(null)}>
                        Cancel
                      </Button>
                      <Button type="submit" size="sm">Save Review</Button>
                    </div>
                  </form>
                )}

                <div className="divide-y divide-[var(--neu-shadow-subtle-dark)]/20">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="py-3 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold">
                          {rev.authorName} · <span className="text-xs text-[var(--neu-accent)]">{rev.rating}★</span>
                        </p>
                        <p className="mt-1 text-xs text-[var(--neu-text-secondary)]">&ldquo;{rev.quote}&rdquo;</p>
                      </div>
                      <div className="shrink-0 space-x-2">
                        <button
                          type="button"
                          onClick={() => setEditingReview(rev)}
                          className="neu-btn inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              title: "Delete Review",
                              message: `Delete review by ${rev.authorName}?`,
                              onConfirm: async () => {
                                  const res = await fetch(`/api/cms/reviews?id=${rev.id}`, { method: "DELETE" });
                                  if (!res.ok) {
                                    const err = await res.json().catch(() => null);
                                    showToast("error", err?.error || "Could not delete review.");
                                    return;
                                  }
                                  showToast("success", "Review deleted.");
                                  loadReviews();
                              },
                            })
                          }
                          className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold text-[var(--neu-danger)] hover:bg-[var(--neu-danger-soft)] transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <PaginationBar
                  page={revPage}
                  totalPages={revPages}
                  total={revTotal}
                  limit={6}
                  onPageChange={setRevPage}
                />
              </section>

              {/* AEO FAQs */}
              <section className="neu-card p-6 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-[var(--neu-text)] flex items-center gap-2">
                      <HelpCircle className="h-5 w-5 text-[var(--neu-accent)]" />
                      AEO / SEO Frequently Asked Questions
                    </h2>
                    <p className="text-xs text-[var(--neu-text-muted)]">
                      Powers both the FAQ accordion and FAQPage JSON-LD schema for Google &amp; AI answers.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() =>
                      setEditingFaq({
                        question: "",
                        answer: "",
                        category: "general",
                        sortOrder: 7,
                        isActive: true,
                      })
                    }
                  >
                    <Plus className="h-4 w-4" />
                    Add FAQ
                  </Button>
                </div>

                <Input
                  type="search"
                  value={faqQ}
                  onChange={(e) => {
                    setFaqQ(e.target.value);
                    setFaqPage(1);
                  }}
                  placeholder="Filter FAQs..."
                  className="max-w-xs"
                />

                {editingFaq && (
                  <form
                    onSubmit={handleSaveFaq}
                    noValidate
                    className="neu-inset rounded-[24px] p-5 space-y-3.5"
                  >
                    <FormErrorBanner errors={faqErrors} />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <Input
                        required
                        className="sm:col-span-2"
                        placeholder="Question"
                        value={editingFaq.question || ""}
                        onChange={(e) =>
                          setEditingFaq((p) => ({ ...p, question: e.target.value }))
                        }
                      />
                      <Input
                        placeholder="Category (location, menu, dietary)"
                        value={editingFaq.category || "general"}
                        onChange={(e) =>
                          setEditingFaq((p) => ({ ...p, category: e.target.value }))
                        }
                      />
                    </div>
                    <Textarea
                      required
                      placeholder="Concise direct answer..."
                      value={editingFaq.answer || ""}
                      onChange={(e) =>
                        setEditingFaq((p) => ({ ...p, answer: e.target.value }))
                      }
                    />
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => setEditingFaq(null)}>
                        Cancel
                      </Button>
                      <Button type="submit" size="sm">Save FAQ</Button>
                    </div>
                  </form>
                )}

                <div className="divide-y divide-[var(--neu-shadow-subtle-dark)]/20">
                  {faqs.map((f) => (
                    <div key={f.id} className="py-3 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-[var(--neu-text)]">{f.question}</p>
                        <p className="mt-1 text-xs text-[var(--neu-text-secondary)]">{f.answer}</p>
                      </div>
                      <div className="shrink-0 space-x-2">
                        <button
                          type="button"
                          onClick={() => setEditingFaq(f)}
                          className="neu-btn inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              title: "Delete FAQ",
                              message: `Delete "${f.question}"?`,
                              onConfirm: async () => {
                                const res = await fetch(`/api/cms/faqs?id=${f.id}`, { method: "DELETE" });
                                if (!res.ok) {
                                  const err = await res.json().catch(() => null);
                                  showToast("error", err?.error || "Could not delete FAQ.");
                                  return;
                                }
                                showToast("success", "FAQ deleted.");
                                loadFaqs();
                              },
                            })
                          }
                          className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold text-[var(--neu-danger)] hover:bg-[var(--neu-danger-soft)] transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <PaginationBar
                  page={faqPage}
                  totalPages={faqPages}
                  total={faqTotal}
                  limit={6}
                  onPageChange={setFaqPage}
                />
              </section>
            </div>
          )}

          {/* 7. SITE PROFILE & HOURS */}
          {activeTab === "site" && siteProfile && (
            <section className="neu-card p-6 sm:p-7 space-y-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[var(--neu-text)]">
                  Site Profile, Hours &amp; Video URLs
                </h2>
                <p className="text-xs text-[var(--neu-text-muted)]">
                  Updates NAP (Name, Address, Phone), opening hours, Google Maps rating, and cinema video reels across the entire website and JSON-LD schema.
                </p>
              </div>

              <form onSubmit={handleSaveSite} noValidate className="space-y-4">
                <FormErrorBanner errors={siteErrors} />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold">Brand Name</label>
                    <Input
                      required
                      value={siteProfile.brandName}
                      onChange={(e) => setSiteProfile({ ...siteProfile, brandName: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Tagline</label>
                    <Input
                      required
                      value={siteProfile.tagline}
                      onChange={(e) => setSiteProfile({ ...siteProfile, tagline: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Street Address</label>
                    <Input
                      required
                      value={siteProfile.address}
                      onChange={(e) => setSiteProfile({ ...siteProfile, address: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Neighborhood</label>
                    <Input
                      required
                      value={siteProfile.neighborhood}
                      onChange={(e) => setSiteProfile({ ...siteProfile, neighborhood: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Phone Display</label>
                    <Input
                      required
                      value={siteProfile.phone}
                      onChange={(e) => setSiteProfile({ ...siteProfile, phone: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Contact Email</label>
                    <Input
                      type="email"
                      required
                      value={siteProfile.email}
                      onChange={(e) => setSiteProfile({ ...siteProfile, email: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Mon–Sat Hours</label>
                    <Input
                      required
                      value={siteProfile.hoursWeekday}
                      onChange={(e) => setSiteProfile({ ...siteProfile, hoursWeekday: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Sunday Hours</label>
                    <Input
                      required
                      value={siteProfile.hoursSunday}
                      onChange={(e) => setSiteProfile({ ...siteProfile, hoursSunday: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Google Maps URL</label>
                    <Input
                      required
                      value={siteProfile.mapsUrl}
                      onChange={(e) => setSiteProfile({ ...siteProfile, mapsUrl: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold">Rating</label>
                      <Input
                        type="number"
                        step="0.1"
                        value={siteProfile.rating}
                        onChange={(e) => setSiteProfile({ ...siteProfile, rating: Number(e.target.value) })}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Reviews Count</label>
                      <Input
                        type="number"
                        value={siteProfile.reviewCount}
                        onChange={(e) => setSiteProfile({ ...siteProfile, reviewCount: Number(e.target.value) })}
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-[var(--neu-shadow-subtle-dark)]/25 pt-5 space-y-3">
                  <h3 className="text-base font-bold text-[var(--neu-text)]">Social Media Links</h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="site-facebook" className="block text-xs font-semibold text-[var(--neu-text-secondary)]">
                        Facebook Page URL
                      </label>
                      <Input
                        id="site-facebook"
                        type="url"
                        value={siteProfile.socialLinks?.facebook || ""}
                        onChange={(e) =>
                          setSiteProfile({
                            ...siteProfile,
                            socialLinks: {
                              ...siteProfile.socialLinks,
                              facebook: e.target.value,
                            },
                          })
                        }
                        placeholder="https://www.facebook.com/pages/Dami-Korean-restaurant/202458149792893"
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <label htmlFor="site-instagram" className="block text-xs font-semibold text-[var(--neu-text-secondary)]">
                        Instagram Profile URL
                      </label>
                      <Input
                        id="site-instagram"
                        type="url"
                        value={siteProfile.socialLinks?.instagram || ""}
                        onChange={(e) =>
                          setSiteProfile({
                            ...siteProfile,
                            socialLinks: {
                              ...siteProfile.socialLinks,
                              instagram: e.target.value,
                            },
                          })
                        }
                        placeholder="https://www.instagram.com/..."
                        className="mt-1.5"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-[var(--neu-shadow-subtle-dark)]/25 pt-5 space-y-3">
                  <h3 className="text-base font-bold text-[var(--neu-text)]">Video Reel URLs</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold">Hero Cinematic MP4</label>
                      <Input
                        value={siteProfile.videoUrls?.heroCinematic || "/videos/dami-hero-cinematic.mp4"}
                        onChange={(e) =>
                          setSiteProfile({
                            ...siteProfile,
                            videoUrls: {
                              heroCinematic: e.target.value,
                              locationMapTour: siteProfile.videoUrls?.locationMapTour || "/videos/dami-location-map-tour.mp4",
                              signatureCraft: siteProfile.videoUrls?.signatureCraft || "/videos/dami-signature-craft.mp4",
                            },
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Location Map Tour MP4</label>
                      <Input
                        value={siteProfile.videoUrls?.locationMapTour || "/videos/dami-location-map-tour.mp4"}
                        onChange={(e) =>
                          setSiteProfile({
                            ...siteProfile,
                            videoUrls: {
                              heroCinematic: siteProfile.videoUrls?.heroCinematic || "/videos/dami-hero-cinematic.mp4",
                              locationMapTour: e.target.value,
                              signatureCraft: siteProfile.videoUrls?.signatureCraft || "/videos/dami-signature-craft.mp4",
                            },
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Signature Craft MP4</label>
                      <Input
                        value={siteProfile.videoUrls?.signatureCraft || "/videos/dami-signature-craft.mp4"}
                        onChange={(e) =>
                          setSiteProfile({
                            ...siteProfile,
                            videoUrls: {
                              heroCinematic: siteProfile.videoUrls?.heroCinematic || "/videos/dami-hero-cinematic.mp4",
                              locationMapTour: siteProfile.videoUrls?.locationMapTour || "/videos/dami-location-map-tour.mp4",
                              signatureCraft: e.target.value,
                            },
                          })
                        }
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>

                <Button type="submit" disabled={siteSaving}>
                  {siteSaving ? "Saving..." : "Save Site Profile"}
                </Button>
              </form>
            </section>
          )}

          {/* 8. MEDIA LIBRARY */}
          {activeTab === "media" && (
            <section className="neu-card p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-[var(--neu-text)]">
                    AWS Media Library
                  </h2>
                  <p className="text-xs text-[var(--neu-text-muted)]">
                    Upload new photography directly to AWS S3 (`dami-bucharest-media/dami`) served via CloudFront CDN.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 neu-inset-sm rounded-[22px] p-4">
                <Input
                  placeholder="Optional alt text description..."
                  value={uploadAlt}
                  onChange={(e) => setUploadAlt(e.target.value)}
                  className="max-w-xs"
                />
                <label className="neu-btn-accent inline-flex h-11 items-center gap-2 rounded-full px-5 text-xs font-semibold">
                  <Upload className="h-4 w-4" />
                  {uploadingMedia ? "Uploading..." : "Upload Image to AWS S3"}
                  <input
                    type="file"
                    accept="image/*,video/*"
                    disabled={uploadingMedia}
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingMedia(true);
                      try {
                        await uploadToAwsMedia(file, uploadAlt || file.name);
                        setUploadAlt("");
                        showToast("success", "Uploaded asset to AWS S3 & CloudFront.");
                        loadMedia();
                        loadOverview();
                      } catch (err) {
                        showToast("error", err instanceof Error ? err.message : "Upload failed");
                      } finally {
                        setUploadingMedia(false);
                      }
                    }}
                  />
                </label>
              </div>

              <Input
                type="search"
                value={mediaQ}
                onChange={(e) => {
                  setMediaQ(e.target.value);
                  setMediaPage(1);
                }}
                placeholder="Search S3 storage key or alt text..."
                className="max-w-sm"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {mediaAssets.map((asset) => (
                  <div key={asset.id} className="neu-raised-sm rounded-[22px] overflow-hidden">
                    <div className="aspect-video bg-[var(--neu-surface-inset)]">
                      <img
                        src={asset.secureUrl}
                        alt={asset.altText}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-3 space-y-2">
                      <p className="text-xs font-semibold text-[var(--neu-text)] truncate">
                        {asset.storageKey}
                      </p>
                      <p className="text-[11px] text-[var(--neu-text-muted)] line-clamp-1">{asset.altText}</p>
                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(asset.secureUrl);
                            showToast("success", "Copied CloudFront URL.");
                          }}
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[var(--neu-accent)] hover:bg-[var(--neu-accent-soft)] transition-colors cursor-pointer"
                        >
                          <Copy className="h-3 w-3" />
                          Copy URL
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              title: "Remove Media Entry",
                              message: `Remove "${asset.storageKey}" from the CMS library and S3?`,
                              onConfirm: async () => {
                                const res = await fetch(`/api/cms/media?id=${asset.id}`, { method: "DELETE" });
                                if (!res.ok) {
                                  const err = await res.json().catch(() => null);
                                  showToast("error", err?.error || "Could not remove media entry.");
                                  return;
                                }
                                showToast("success", "Media entry removed.");
                                loadMedia();
                              },
                            })
                          }
                          className="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold text-[var(--neu-danger)] hover:bg-[var(--neu-danger-soft)] transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <PaginationBar
                page={mediaPage}
                totalPages={mediaPages}
                total={mediaTotal}
                limit={8}
                onPageChange={setMediaPage}
              />
            </section>
          )}

          {/* 9. ADMIN ACCESS & SECURITY */}
          {activeTab === "security" && (
            <section className="neu-card p-6 sm:p-7 space-y-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[var(--neu-text)]">
                  Hidden CMS Path &amp; Administrator Credentials
                </h2>
                <p className="mt-1 text-sm text-[var(--neu-text-secondary)]">
                  Change the secret URL path where this CMS is hosted, or update your
                  administrator username and password. Once saved, the previous URL path
                  immediately returns <strong>404 Not Found</strong>.
                </p>
              </div>

              <form onSubmit={handleSaveSecurity} noValidate className="max-w-lg space-y-4">
                <FormErrorBanner errors={secErrors} />
                <div>
                  <label htmlFor="sec-path" className="block text-sm font-medium text-[var(--neu-text)]">
                    Hidden CMS URL Path *
                  </label>
                  <p className="text-xs text-[var(--neu-text-muted)] mb-1">
                    Must start with <code className="neu-inset-sm rounded-md px-1.5 py-0.5 font-mono text-[11px] text-[var(--neu-accent)]">/</code> using lowercase letters, numbers, or hyphens (e.g.{" "}
                    <code className="neu-inset-sm rounded-md px-1.5 py-0.5 font-mono text-[11px] text-[var(--neu-accent)]">/admin</code> or <code className="neu-inset-sm rounded-md px-1.5 py-0.5 font-mono text-[11px] text-[var(--neu-accent)]">/dami-studio-2026</code>). Reserved routes like{" "}
                    <code className="neu-inset-sm rounded-md px-1.5 py-0.5 font-mono text-[11px] text-[var(--neu-accent)]">/menu</code>, <code className="neu-inset-sm rounded-md px-1.5 py-0.5 font-mono text-[11px] text-[var(--neu-accent)]">/reservations</code>, or <code className="neu-inset-sm rounded-md px-1.5 py-0.5 font-mono text-[11px] text-[var(--neu-accent)]">/api</code> are blocked.
                  </p>
                  <Input
                    id="sec-path"
                    required
                    value={secAdminPath}
                    onChange={(e) => setSecAdminPath(e.target.value)}
                    placeholder="/admin"
                  />
                </div>

                <div>
                  <label htmlFor="sec-user" className="block text-sm font-medium text-[var(--neu-text)]">
                    Administrator Username *
                  </label>
                  <Input
                    id="sec-user"
                    required
                    value={secUsername}
                    onChange={(e) => setSecUsername(e.target.value)}
                    className="mt-1"
                  />
                </div>

                <div>
                  <label htmlFor="sec-new-pass" className="block text-sm font-medium text-[var(--neu-text)]">
                    New Password (optional — leave blank to keep current)
                  </label>
                  <Input
                    id="sec-new-pass"
                    type="password"
                    minLength={10}
                    value={secNewPassword}
                    onChange={(e) => setSecNewPassword(e.target.value)}
                    placeholder="10+ chars with uppercase, lowercase, number, and symbol"
                    className="mt-1"
                  />
                  {secNewPassword.length > 0 &&
                    (() => {
                      const st = evaluatePasswordStrength(secNewPassword);
                      const pct = ((st.score + 1) / 5) * 100;
                      const barColor = st.isValid
                        ? "bg-[var(--neu-success)]"
                        : st.score >= 2
                          ? "bg-[var(--neu-accent)]"
                          : "bg-[var(--neu-danger)]";
                      const items = [
                        { ok: st.checks.minLength, label: "10+ chars" },
                        { ok: st.checks.upper, label: "A–Z" },
                        { ok: st.checks.lower, label: "a–z" },
                        { ok: st.checks.number, label: "0–9" },
                        { ok: st.checks.symbol, label: "Symbol" },
                      ];
                      return (
                        <div className="neu-inset-sm mt-3 rounded-2xl p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between text-[11px] font-semibold">
                            <span className="text-[var(--neu-text-muted)]">Password strength</span>
                            <span
                              className={
                                st.isValid
                                  ? "text-[var(--neu-success)]"
                                  : "text-[var(--neu-accent)]"
                              }
                            >
                              {st.label}
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--neu-bg)]">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {items.map((c) => (
                              <span
                                key={c.label}
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                  c.ok
                                    ? "bg-[var(--neu-success-soft)] text-[var(--neu-success)]"
                                    : "neu-raised-sm text-[var(--neu-text-muted)]"
                                }`}
                              >
                                {c.ok ? "✓ " : "· "}
                                {c.label}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                </div>

                <div className="border-t border-[var(--neu-shadow-subtle-dark)]/25 pt-4">
                  <label htmlFor="sec-cur-pass" className="block text-sm font-medium text-[var(--neu-text)]">
                    Current Password (required to confirm changes) *
                  </label>
                  <Input
                    id="sec-cur-pass"
                    type="password"
                    required
                    value={secCurrentPassword}
                    onChange={(e) => setSecCurrentPassword(e.target.value)}
                    placeholder="Enter your current CMS password"
                    className="mt-1"
                  />
                </div>

                <Button type="submit" disabled={secSaving}>
                  {secSaving ? "Updating Security..." : "Save Access & Redirect"}
                </Button>
              </form>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
