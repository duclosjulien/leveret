import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, use, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { type Amounts, BASICS, type Day, dayKey, DEFAULT_KG, DEFAULT_PINS, type Food } from './nutrition';

const KEY = 'nutrition.v2';
const OLD_KEY = 'nutrition.v1';
const RETRY_MS = 5000;
const EMPTY: Day = { log: [] };

type Saved = {
  kg: number;
  pins: string[];
  /** Foods the user created, plus their edits to built-in ones. */
  custom: Record<string, Food>;
  /** Ids of foods the user removed. */
  removed: string[];
  days: Record<string, Day>;
};

const START: Saved = { kg: DEFAULT_KG, pins: DEFAULT_PINS, custom: {}, removed: [], days: {} };

/** Meals used to be made of other foods. Now they only hold their own amounts. */
type OldFood = Food & { parts?: Record<string, number> };

const tidy = (saved: Saved): Saved => ({
  ...saved,
  custom: Object.fromEntries(Object.entries(saved.custom).map(([id, { parts, ...f }]: [string, OldFood]) => [id, parts ? { ...f, meal: true } : f])),
});

/** v1 amounts were protein, calcium, iron, folate, vitamin D, choline. */
function upgrade(old: Saved): Saved {
  const omega3 = (id: string): number => {
    const parts = (old.custom[id] as OldFood | undefined)?.parts;
    if (parts) return Object.entries(parts).reduce((sum, [part, n]) => sum + omega3(part) * n, 0);
    return BASICS.find((f) => f.id === id)?.v[4] ?? 0;
  };
  const convert = <X extends { v: Amounts }>(x: X, id: string): X => ({ ...x, v: [x.v[0], x.v[1], x.v[4], x.v[5], omega3(id)] });
  return {
    ...old,
    // 'pill' was the prenatal vitamin.
    custom: Object.fromEntries(Object.entries(old.custom).filter(([id]) => id !== 'pill').map(([id, f]) => [id, convert(f, id)])),
    days: Object.fromEntries(Object.entries(old.days).map(([key, day]) => [key, { log: day.log.map((l) => convert(l, l.foodId)) }])),
  };
}

async function load(): Promise<Saved> {
  const text = await AsyncStorage.getItem(KEY);
  if (text) return tidy({ ...START, ...JSON.parse(text) });
  const old = await AsyncStorage.getItem(OLD_KEY);
  return old ? tidy(upgrade({ ...START, ...JSON.parse(old) })) : START;
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function useStoreValue() {
  const [data, setData] = useState<Saved>(START);
  const [status, setStatus] = useState<'loading' | 'ready' | 'unreadable'>('loading');
  const [saveFailed, setSaveFailed] = useState(false);
  const [today, setToday] = useState(dayKey());
  const [toast, setToast] = useState<{ text: string; undo: Saved } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    load()
      .then((saved) => {
        setData(saved);
        setStatus('ready');
      })
      // Leave what is stored alone if it cannot be read.
      .catch(() => setStatus('unreadable'));
  }, []);

  useEffect(() => {
    if (status !== 'ready') return;
    let current = true;
    let retry: ReturnType<typeof setTimeout> | undefined;
    // Keeps trying until it works, or until newer data takes over.
    const save = () => {
      AsyncStorage.setItem(KEY, JSON.stringify(data)).then(
        () => { if (current) setSaveFailed(false); },
        () => {
          if (!current) return;
          setSaveFailed(true);
          retry = setTimeout(save, RETRY_MS);
        },
      );
    };
    save();
    return () => {
      current = false;
      clearTimeout(retry);
    };
  }, [data, status]);

  // Start a fresh day at midnight, or when the app is reopened on a later day.
  useEffect(() => {
    const check = () => setToday(dayKey());
    const interval = setInterval(check, 30_000);
    const sub = AppState.addEventListener('change', check);
    return () => {
      clearInterval(interval);
      sub.remove();
    };
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return useMemo(() => {
    const day = data.days[today] ?? EMPTY;
    const known = [
      ...Object.values(data.custom).filter((f) => f.mine).reverse(),
      ...BASICS.map((f) => data.custom[f.id] ?? f),
    ];
    const foods = known.filter((f) => !data.removed.includes(f.id));

    const change = (next: Partial<Saved>, text?: string) => {
      setData({ ...data, ...next });
      clearTimeout(timer.current);
      setToast(text ? { text, undo: data } : null);
      if (text) timer.current = setTimeout(() => setToast(null), 5000);
    };
    const setDay = (next: Partial<Day>) => {
      // Stamp with the real date, in case midnight passed a moment ago.
      const key = dayKey();
      setToday(key);
      return { days: { ...data.days, [key]: { ...(data.days[key] ?? EMPTY), ...next } } };
    };
    const eat = (f: Food) => {
      const { log } = data.days[dayKey()] ?? EMPTY;
      const entry = { key: newId(), foodId: f.id, name: f.name, serving: f.serving, icon: f.icon, tint: f.tint, v: f.v, at: Date.now() };
      return setDay({ log: [entry, ...log] });
    };

    return {
      status, unsaved: status === 'unreadable' || saveFailed, day, foods, kg: data.kg, pins: data.pins, toast: toast?.text,
      quick: data.pins.map((id) => foods.find((f) => f.id === id)).filter((f) => f !== undefined),
      countOf: (id: string) => day.log.filter((l) => l.foodId === id).length,
      add: (f: Food) => change(eat(f), `Ajouté\u00a0: ${f.name}`),
      remove: (key: string, name: string) => change(setDay({ log: day.log.filter((l) => l.key !== key) }), `Retiré\u00a0: ${name}`),
      togglePin: (id: string) => change({ pins: data.pins.includes(id) ? data.pins.filter((p) => p !== id) : [...data.pins, id] }),
      unpin: (f: Food) => change({ pins: data.pins.filter((p) => p !== f.id) }, `Retiré\u00a0: ${f.name}`),
      setKg: (kg: number) => change({ kg: Math.min(150, Math.max(40, kg)) }),
      saveFood: (f: Omit<Food, 'id'> & { id?: string }, pinned: boolean, eaten: boolean) => {
        const id = f.id ?? newId();
        const saved: Food = { ...f, id, mine: f.id ? f.mine : true };
        const pins = data.pins.filter((p) => p !== id || pinned);
        if (pinned && !pins.includes(id)) pins.push(id);
        const next = { custom: { ...data.custom, [id]: saved }, pins };
        if (eaten) change({ ...next, ...eat(saved) }, `Ajouté\u00a0: ${saved.name}`);
        else change(next, `Enregistré\u00a0: ${saved.name}`);
      },
      deleteFood: (f: Food) => {
        change({ removed: [...data.removed, f.id], pins: data.pins.filter((p) => p !== f.id) }, `Retiré\u00a0: ${f.name}`);
      },
      undo: () => {
        clearTimeout(timer.current);
        if (toast) setData(toast.undo);
        setToast(null);
      },
    };
  }, [data, status, saveFailed, today, toast]);
}

const StoreContext = createContext<ReturnType<typeof useStoreValue> | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  return <StoreContext value={useStoreValue()}>{children}</StoreContext>;
}

export function useStore() {
  const store = use(StoreContext);
  if (!store) throw new Error('useStore needs a StoreProvider above it');
  return store;
}
