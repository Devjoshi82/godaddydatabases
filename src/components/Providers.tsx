'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { CartItemExpanded, ProjectDetails } from '@/lib/types';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
  company?: string;
  phone?: string;
  address?: string;
}

export interface SavedProject {
  id: number;
  project_name: string;
  website_url: string;
  project_type: string;
  project_status: string;
  project_description: string;
  service_requirements_json: string;
}

export const EMPTY_PROJECT_DETAILS: ProjectDetails = {
  project_id: null,
  project_name: '',
  website_url: '',
  project_type: 'Business Website',
  project_status: 'New Project',
  project_description: '',
  service_requirements: {},
};

interface AppContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  cart: CartItemExpanded[];
  cartLoading: boolean;
  addToCart: (item: CartItemExpanded) => Promise<void>;
  updatePackageInCart: (itemId: number, packageId: number) => Promise<void>;
  removeFromCart: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  projectDetails: ProjectDetails;
  savedProjects: SavedProject[];
  setProjectDetailsLocal: (details: ProjectDetails) => void;
  saveProjectDetails: (details: ProjectDetails, saveToAccount?: boolean) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);
const GUEST_CART_KEY = 'gd_guest_cart_v1';
const GUEST_PROJECT_KEY = 'gd_guest_project_v1';

export function Providers({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItemExpanded[]>([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [projectDetails, setProjectDetails] = useState<ProjectDetails>(EMPTY_PROJECT_DETAILS);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>([]);

  const loadGuestCart = useCallback((): CartItemExpanded[] => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(GUEST_CART_KEY);
      return raw ? (JSON.parse(raw) as CartItemExpanded[]) : [];
    } catch {
      return [];
    }
  }, []);

  const saveGuestCart = useCallback((items: CartItemExpanded[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  }, []);

  const loadGuestProject = useCallback((): ProjectDetails => {
    if (typeof window === 'undefined') return EMPTY_PROJECT_DETAILS;
    try {
      const raw = localStorage.getItem(GUEST_PROJECT_KEY);
      return raw ? ({ ...EMPTY_PROJECT_DETAILS, ...JSON.parse(raw) } as ProjectDetails) : EMPTY_PROJECT_DETAILS;
    } catch {
      return EMPTY_PROJECT_DETAILS;
    }
  }, []);

  const saveGuestProject = useCallback((details: ProjectDetails) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(GUEST_PROJECT_KEY, JSON.stringify(details));
  }, []);

  const refreshCart = useCallback(async () => {
    setCartLoading(true);
    try {
      const res = await fetch('/api/cart', { cache: 'no-store' });
      const data = await res.json();
      if (data.authenticated) {
        const guestItems = loadGuestCart();
        const guestProject = loadGuestProject();

        if (guestItems.length > 0) {
          const syncRes = await fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: guestItems }),
          });
          const syncData = await syncRes.json();
          localStorage.removeItem(GUEST_CART_KEY);
          setCart(syncData.items || []);
        } else {
          setCart(data.items || []);
        }

        if (guestProject.project_name && !data.projectDetails?.project_name) {
          const projRes = await fetch('/api/cart', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ projectDetails: guestProject, saveToAccount: true }),
          });
          const projData = await projRes.json();
          localStorage.removeItem(GUEST_PROJECT_KEY);
          setProjectDetails(projData.projectDetails || guestProject);
          setSavedProjects(projData.savedProjects || []);
        } else {
          setProjectDetails(data.projectDetails || EMPTY_PROJECT_DETAILS);
          setSavedProjects(data.savedProjects || []);
        }
      } else {
        setCart(loadGuestCart());
        setProjectDetails(loadGuestProject());
        setSavedProjects([]);
      }
    } catch {
      setCart(loadGuestCart());
      setProjectDetails(loadGuestProject());
    } finally {
      setCartLoading(false);
    }
  }, [loadGuestCart, loadGuestProject]);

  const refreshUser = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/session', { cache: 'no-store' });
      const data = await res.json();
      setUser(data.user || null);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await refreshUser();
      await refreshCart();
    })();
  }, [refreshUser, refreshCart]);

  const logout = useCallback(async () => {
    await fetch('/api/auth/session', { method: 'POST' });
    setUser(null);
    setCart([]);
    setProjectDetails(EMPTY_PROJECT_DETAILS);
    setSavedProjects([]);
  }, []);

  const addToCart = useCallback(
    async (item: CartItemExpanded) => {
      if (user) {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item),
        });
        const data = await res.json();
        if (data.items) setCart(data.items);
      } else {
        const current = loadGuestCart();
        const idx = current.findIndex((c) =>
          item.item_type === 'monthly_plan'
            ? c.item_type === 'monthly_plan' && c.monthly_plan_id === item.monthly_plan_id
            : c.item_type === 'service' && c.service_id === item.service_id
        );
        let next: CartItemExpanded[];
        if (idx >= 0) {
          next = current.map((c, i) => (i === idx ? { ...item, id: c.id } : c));
        } else {
          next = [...current, { ...item, id: Date.now() }];
        }
        saveGuestCart(next);
        setCart(next);
      }
    },
    [user, loadGuestCart, saveGuestCart]
  );

  const updatePackageInCart = useCallback(
    async (itemId: number, packageId: number) => {
      if (user) {
        const res = await fetch('/api/cart', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: itemId, package_id: packageId }),
        });
        const data = await res.json();
        if (data.items) setCart(data.items);
      } else {
        const current = loadGuestCart();
        const next = current.map((c) => {
          if (c.id !== itemId || !c.available_packages) return c;
          const pkg = c.available_packages.find((p) => p.id === packageId);
          if (!pkg) return c;
          return {
            ...c,
            package_id: pkg.id,
            package_name: pkg.tier_name,
            price_inr: pkg.price_inr,
            billing_frequency: pkg.billing_frequency,
          };
        });
        saveGuestCart(next);
        setCart(next);
      }
    },
    [user, loadGuestCart, saveGuestCart]
  );

  const removeFromCart = useCallback(
    async (itemId: number) => {
      if (user) {
        const res = await fetch(`/api/cart?id=${itemId}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.items) setCart(data.items);
      } else {
        const next = loadGuestCart().filter((c) => c.id !== itemId);
        saveGuestCart(next);
        setCart(next);
      }
    },
    [user, loadGuestCart, saveGuestCart]
  );

  const clearCart = useCallback(async () => {
    if (user) {
      await fetch('/api/cart?id=all', { method: 'DELETE' });
    } else {
      localStorage.removeItem(GUEST_CART_KEY);
      localStorage.removeItem(GUEST_PROJECT_KEY);
    }
    setCart([]);
    setProjectDetails(EMPTY_PROJECT_DETAILS);
  }, [user]);

  const setProjectDetailsLocal = useCallback(
    (details: ProjectDetails) => {
      setProjectDetails(details);
      if (!user) {
        saveGuestProject(details);
      }
    },
    [user, saveGuestProject]
  );

  const saveProjectDetails = useCallback(
    async (details: ProjectDetails, saveToAccount = true) => {
      setProjectDetails(details);
      if (user) {
        const res = await fetch('/api/cart', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ projectDetails: details, saveToAccount }),
        });
        const data = await res.json();
        if (data.projectDetails) setProjectDetails(data.projectDetails);
        if (data.savedProjects) setSavedProjects(data.savedProjects);
      } else {
        saveGuestProject(details);
      }
    },
    [user, saveGuestProject]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        refreshUser,
        logout,
        cart,
        cartLoading,
        addToCart,
        updatePackageInCart,
        removeFromCart,
        clearCart,
        refreshCart,
        projectDetails,
        savedProjects,
        setProjectDetailsLocal,
        saveProjectDetails,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside Providers');
  return ctx;
}
