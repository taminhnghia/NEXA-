import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AcademyCourse,
  AppMode,
  Brand,
  CartItemInput,
  Category,
  ComboCampaign,
  CommunityEvent,
  FaqItem,
  FeatureFlags,
  Locale,
  NexaShop,
  OnboardingState,
  Product,
  ServiceCategory,
  ServiceProvider,
  UserProfile,
  UserRole,
  VoucherDef,
} from '../shared/types.ts';

export interface DemoPersonaSummary {
  id: string;
  name: string;
  roles: UserRole[];
  activeRole: UserRole;
  isOwnerBootstrap: boolean;
}

export interface BootstrapData {
  mode: AppMode;
  flags: FeatureFlags;
  categories: Category[];
  brands: Brand[];
  products: Product[];
  combos: ComboCampaign[];
  vouchers: VoucherDef[];
  shops: NexaShop[];
  serviceCategories: ServiceCategory[];
  serviceProviders: ServiceProvider[];
  academy: AcademyCourse[];
  communityEvents: CommunityEvent[];
  faqs: FaqItem[];
  demoPersonas: DemoPersonaSummary[];
}

interface ToastItem {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface NexaContextValue {
  bootstrap: BootstrapData | null;
  loading: boolean;
  loadError: string | null;
  refreshBootstrap: () => Promise<void>;
  locale: Locale;
  setLocale: (l: Locale) => void;
  user: UserProfile | null;
  token: string | null; // Held strictly in memory (never localStorage)
  demoLogin: (userId: string) => Promise<void>;
  register: (payload: { name: string; email: string; password: string; city?: string; district?: string }) => Promise<{ ok: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  switchRole: (role: UserRole) => Promise<void>;
  setUserDirect: (u: UserProfile) => void;
  cart: CartItemInput[];
  cartCount: number;
  addToCart: (skuId: string, qty?: number, meta?: Pick<CartItemInput, 'variantId' | 'skuCode' | 'label' | 'priceVndSnapshot'>) => void;
  updateCartQty: (skuId: string, qty: number) => void;
  removeFromCart: (skuId: string) => void;
  clearCart: () => void;
  replaceCart: (items: CartItemInput[]) => void;
  compareIds: string[];
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  activeShopSlug: string | null;
  setActiveShopSlug: (slug: string | null) => void;
  onboarding: Record<string, OnboardingState>;
  saveOnboarding: (state: OnboardingState) => void;
  isOnline: boolean;
  notify: (text: string, tone?: 'info' | 'success' | 'error') => void;
  api: <T>(url: string, init?: RequestInit) => Promise<{ ok: boolean; status: number; data: T }>;
  trackEvent: (name: string, dedupKey: string, meta?: Record<string, string | number | boolean>) => void;
}

const NexaContext = createContext<NexaContextValue | null>(null);

const CART_STORAGE_KEY = 'nexa_demo_cart_v1';
const LOCALE_STORAGE_KEY = 'nexa_locale_v1';
const ONBOARDING_STORAGE_KEY = 'nexa_onboarding_v1';

export function NexaProvider({ children }: { children: React.ReactNode }) {
  const [bootstrap, setBootstrap] = useState<BootstrapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [activeShopSlug, setActiveShopSlug] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));

  const [cart, setCart] = useState<CartItemInput[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [onboarding, setOnboarding] = useState<Record<string, OnboardingState>>(() => {
    try {
      const raw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  const notify = useCallback((text: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const api = useCallback(
    async <T,>(url: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers || {});
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const res = await fetch(url, { ...init, headers });
      let data = {} as T;
      try {
        data = (await res.json()) as T;
      } catch {
        // non-JSON response
      }
      return { ok: res.ok, status: res.status, data };
    },
    [token],
  );

  const refreshBootstrap = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as BootstrapData;
      setBootstrap(data);
    } catch {
      setLoadError('Không thể tải dữ liệu từ máy chủ preview. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshBootstrap();
  }, [refreshBootstrap]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, l);
    } catch {
      // ignore
    }
  }, []);

  const restoreGuestCart = useCallback(
    async (authToken: string) => {
      if (cart.length === 0) return;
      try {
        const res = await fetch('/api/cart/merge', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ items: cart }),
        });
        if (!res.ok) return;
        const merged = (await res.json()) as { items?: CartItemInput[]; restoredCount?: number };
        if (merged.items && merged.items.length > 0) {
          setCart(merged.items);
          notify(`Đã khôi phục ${merged.restoredCount ?? merged.items.length} sản phẩm trong giỏ hàng của bạn.`, 'info');
        }
      } catch {
        // Keep local guest cart intact if merge fails
      }
    },
    [cart, notify],
  );

  const demoLogin = useCallback(
    async (userId: string) => {
      const res = await fetch('/api/auth/demo-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) {
        notify('Không thể chuyển persona demo.', 'error');
        return;
      }
      const data = (await res.json()) as { token: string; user: UserProfile };
      setToken(data.token);
      setUser(data.user);
      notify(`Đã vào chế độ DEMO: ${data.user.name} (${data.user.nexaId})`, 'success');
      void restoreGuestCart(data.token);
    },
    [notify, restoreGuestCart],
  );

  const register = useCallback(
    async (payload: { name: string; email: string; password: string; city?: string; district?: string }) => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { token?: string; user?: UserProfile; message?: string };
      if (!res.ok || !data.token || !data.user) {
        return { ok: false, error: data.message || 'Đăng ký chưa thành công.' };
      }
      setToken(data.token);
      setUser(data.user);
      notify(`Đăng ký thành công — NEXA ID: ${data.user.nexaId}`, 'success');
      void restoreGuestCart(data.token);
      return { ok: true };
    },
    [notify, restoreGuestCart],
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { token?: string; user?: UserProfile; message?: string };
      if (!res.ok || !data.token || !data.user) {
        return { ok: false, error: data.message || 'Đăng nhập chưa thành công.' };
      }
      setToken(data.token);
      setUser(data.user);
      notify(`Xin chào ${data.user.name} (${data.user.nexaId})`, 'success');
      void restoreGuestCart(data.token);
      return { ok: true };
    },
    [notify, restoreGuestCart],
  );

  const logout = useCallback(async () => {
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
    setUser(null);
    notify('Đã đăng xuất.', 'info');
  }, [token, notify]);

  const switchRole = useCallback(
    async (role: UserRole) => {
      const res = await api<{ user: UserProfile; message?: string }>('/api/auth/switch-role', {
        method: 'POST',
        body: JSON.stringify({ role }),
      });
      if (res.ok && res.data.user) {
        setUser(res.data.user);
        notify(`Đã chuyển vai trò làm việc: ${role}`, 'info');
      } else {
        notify(res.data.message || 'Không thể chuyển vai trò.', 'error');
      }
    },
    [api, notify],
  );

  const addToCart = useCallback(
    (skuId: string, qty = 1, meta?: Pick<CartItemInput, 'variantId' | 'skuCode' | 'label' | 'priceVndSnapshot'>) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.skuId === skuId);
        if (existing) {
          return prev.map((i) =>
            i.skuId === skuId ? { ...i, ...(meta || {}), quantity: Math.min(99, i.quantity + qty) } : i,
          );
        }
        return [...prev, { skuId, quantity: Math.max(1, qty), ...(meta || {}) }];
      });
      notify('Đã thêm vào giỏ hàng.', 'success');
    },
    [notify],
  );

  const updateCartQty = useCallback((skuId: string, qty: number) => {
    setCart((prev) =>
      qty <= 0 ? prev.filter((i) => i.skuId !== skuId) : prev.map((i) => (i.skuId === skuId ? { ...i, quantity: Math.min(99, qty) } : i)),
    );
  }, []);

  const removeFromCart = useCallback((skuId: string) => {
    setCart((prev) => prev.filter((i) => i.skuId !== skuId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);
  const replaceCart = useCallback((items: CartItemInput[]) => setCart(items), []);

  const toggleCompare = useCallback(
    (productId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) return prev.filter((id) => id !== productId);
        if (prev.length >= 3) {
          notify('Chỉ so sánh tối đa 3 sản phẩm cùng lúc.', 'info');
          return prev;
        }
        notify('Đã thêm vào khay so sánh.', 'info');
        return [...prev, productId];
      });
    },
    [notify],
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const saveOnboarding = useCallback((state: OnboardingState) => {
    setOnboarding((prev) => {
      const next = { ...prev, [state.journey]: state };
      try {
        localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const trackEvent = useCallback(
    (name: string, dedupKey: string, meta?: Record<string, string | number | boolean>) => {
      if (!user?.consents.analytics) return; // Strictly respect opt-in consent
      void api('/api/events', {
        method: 'POST',
        body: JSON.stringify({ name, dedupKey, consentGiven: true, meta }),
      }).catch(() => {});
    },
    [api, user?.consents.analytics],
  );

  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <NexaContext.Provider
      value={{
        bootstrap,
        loading,
        loadError,
        refreshBootstrap,
        locale,
        setLocale,
        user,
        token,
        demoLogin,
        register,
        login,
        logout,
        switchRole,
        setUserDirect: setUser,
        cart,
        cartCount,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        replaceCart,
        compareIds,
        toggleCompare,
        clearCompare,
        activeShopSlug,
        setActiveShopSlug,
        onboarding,
        saveOnboarding,
        isOnline,
        notify,
        api,
        trackEvent,
      }}
    >
      {children}
      {/* Toast stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 md:bottom-6"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`rounded-xl px-4 py-3 text-sm font-medium shadow-lg transition ${
                t.tone === 'error'
                  ? 'bg-[#ED2532] text-white'
                  : t.tone === 'success'
                    ? 'bg-[#168744] text-white'
                    : 'bg-[#0A1D4F] text-white'
              }`}
            >
              {t.text}
            </div>
          ))}
        </div>
      )}
    </NexaContext.Provider>
  );
}

export function useNexa() {
  const ctx = useContext(NexaContext);
  if (!ctx) throw new Error('useNexa must be used inside NexaProvider');
  return ctx;
}
