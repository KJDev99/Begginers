"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { VOCAB } from "@/data/vocab";
import { wordEmoji } from "@/data/vocab-emoji";
import type {
  AppState,
  CustomQuiz,
  CustomVocab,
  CustomGrammar,
  Example,
  Grammar,
  GrammarNote,
  VocabWord,
} from "@/data/types";
import { GRAMMAR_BASE, withCustom } from "./grammar";
import { writableTotal } from "./progress";
import { warmUpVoices } from "./speech";
import { supabaseBrowser } from "./supabase/browser";
import {
  EMPTY_CONTENT,
  fetchRemoteContent,
  type RemoteContent,
} from "./supabase/content";
import { today, yesterday } from "./utils";

const KEY = "hanguk_v2";

export const DEFAULT_STATE: AppState = {
  letters: {},
  box: {},
  gread: {},
  correct: 0,
  xp: 0,
  streak: 0,
  last: "",
  wrong: [],
  cVocab: [],
  cGrammar: [],
  cQuiz: [],
  theme: "light",
  flashIdx: 0,
  gnotes: {},
  wrote: {},
};

function loadState(): AppState {
  if (typeof window === "undefined") return { ...DEFAULT_STATE };
  try {
    const raw = window.localStorage.getItem(KEY);
    const s: AppState = { ...DEFAULT_STATE, ...(raw ? JSON.parse(raw) : {}) };
    // Asl loyihadagi bir martalik migratsiya.
    if (!s.v3) {
      s.theme = "light";
      s.v3 = 1;
    }
    return s;
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function persist(s: AppState): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* kvota to'lgan bo'lsa jim o'tamiz */
  }
}

type Store = {
  state: AppState;
  /** localStorage o'qilganmi — skeleton ko'rsatish uchun. */
  ready: boolean;

  /** Holatni o'zgartiradi va saqlaydi. */
  update: (fn: (draft: AppState) => void) => void;

  /* ---- qulay amallar ---- */
  addXP: (n: number) => void;
  touchStreak: () => void;
  toggleLetter: (ch: string) => boolean;
  markGrammarRead: (id: string) => boolean;
  setBox: (id: string, value: number) => void;
  toggleMemorized: (id: string) => boolean;
  /** Yozuv mashqi: belgini yozildi deb belgilaydi. */
  markWritten: (key: string) => boolean;
  addGrammarExample: (id: string, example: Example) => void;
  addGrammarException: (id: string, text: string) => void;
  addCustomGrammar: (g: CustomGrammar) => void;
  addCustomVocab: (v: CustomVocab) => void;
  addCustomQuiz: (q: CustomQuiz) => void;
  toggleTheme: () => void;
  reset: () => void;

  /* ---- hosilalar ---- */
  /** Loyiha + Supabase + foydalanuvchi so'zlari */
  vocab: VocabWord[];
  /** Loyiha + Supabase + foydalanuvchi grammatikalari */
  grammar: Grammar[];
  /** Foydalanuvchi + Supabase test savollari */
  quizExtra: CustomQuiz[];
  grammarCount: number;
  /** Yozuv mashqidagi jami belgilar soni (joriy lug'at bo'yicha) */
  writableCount: number;
  level: string;
  note: (id: string) => GrammarNote;
  /** Supabase materiallari yuklab bo'lindimi */
  remoteLoaded: boolean;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [ready, setReady] = useState(false);
  const [remote, setRemote] = useState<RemoteContent>(EMPTY_CONTENT);
  const [remoteLoaded, setRemoteLoaded] = useState(false);

  // Birinchi renderdan keyin localStorage dan o'qiymiz (SSR bilan mos bo'lishi uchun).
  useEffect(() => {
    setState(loadState());
    setReady(true);
    warmUpVoices();
  }, []);

  // Admin panelida qo'shilgan materiallarni Supabase'dan olamiz.
  // Supabase ulanmagan bo'lsa — hech narsa o'zgarmaydi, sayt o'z materiali
  // bilan ishlaydi.
  useEffect(() => {
    let alive = true;
    fetchRemoteContent(supabaseBrowser())
      .then((c) => {
        if (alive) setRemote(c);
      })
      .catch(() => {
        /* tarmoq xatosi — loyiha materiali yetarli */
      })
      .finally(() => {
        if (alive) setRemoteLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Mavzuni <html> ga qo'llaymiz.
  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.classList.toggle("light", state.theme === "light");
    root.style.colorScheme = state.theme === "light" ? "light" : "dark";
  }, [state.theme, ready]);

  const update = useCallback((fn: (draft: AppState) => void) => {
    setState((prev) => {
      const draft: AppState = structuredClone(prev);
      fn(draft);
      persist(draft);
      return draft;
    });
  }, []);

  const addXP = useCallback(
    (n: number) => update((d) => void (d.xp += n)),
    [update],
  );

  const touchStreak = useCallback(() => {
    update((d) => {
      const t = today();
      if (d.last === t) return;
      d.streak = d.last === yesterday() ? d.streak + 1 : 1;
      d.last = t;
    });
  }, [update]);

  /** Harfni belgilaydi/bekor qiladi. @returns yangi holat (o'rganilganmi) */
  const toggleLetter = useCallback(
    (ch: string) => {
      const next = !state.letters[ch];
      update((d) => {
        d.letters[ch] = next;
        if (next) {
          d.xp += 2;
          const t = today();
          if (d.last !== t) {
            d.streak = d.last === yesterday() ? d.streak + 1 : 1;
            d.last = t;
          }
        }
      });
      return next;
    },
    [state.letters, update],
  );

  /** Grammatikani o'qilgan deb belgilaydi. @returns birinchi marta ochilganmi */
  const markGrammarRead = useCallback(
    (id: string) => {
      if (state.gread[id]) return false;
      update((d) => {
        if (d.gread[id]) return;
        d.gread[id] = 1;
        d.xp += 5;
        const t = today();
        if (d.last !== t) {
          d.streak = d.last === yesterday() ? d.streak + 1 : 1;
          d.last = t;
        }
      });
      return true;
    },
    [state.gread, update],
  );

  const setBox = useCallback(
    (id: string, value: number) => update((d) => void (d.box[id] = value)),
    [update],
  );

  /** "Yodladim" tugmasi. @returns yodlangan holatga o'tdimi */
  const toggleMemorized = useCallback(
    (id: string) => {
      const known = (state.box[id] || 0) >= 3;
      update((d) => {
        if (known) {
          d.box[id] = 1;
        } else {
          d.box[id] = 3;
          d.xp += 3;
          const t = today();
          if (d.last !== t) {
            d.streak = d.last === yesterday() ? d.streak + 1 : 1;
            d.last = t;
          }
        }
      });
      return !known;
    },
    [state.box, update],
  );

  /**
   * Yozuv mashqida belgi to'g'ri yozilganda chaqiriladi.
   * @returns birinchi marta yozildimi (XP shunda beriladi)
   */
  const markWritten = useCallback(
    (key: string) => {
      const first = !(state.wrote || {})[key];
      update((d) => {
        d.wrote = d.wrote || {};
        if (d.wrote[key]) return;
        d.wrote[key] = true;
        d.xp += 3;
        const t = today();
        if (d.last !== t) {
          d.streak = d.last === yesterday() ? d.streak + 1 : 1;
          d.last = t;
        }
      });
      return first;
    },
    [state.wrote, update],
  );

  const addGrammarExample = useCallback(
    (id: string, example: Example) =>
      update((d) => {
        const n = (d.gnotes[id] = d.gnotes[id] || { exc: [], ex: [] });
        n.ex.push(example);
      }),
    [update],
  );

  const addGrammarException = useCallback(
    (id: string, text: string) =>
      update((d) => {
        const n = (d.gnotes[id] = d.gnotes[id] || { exc: [], ex: [] });
        n.exc.push(text);
      }),
    [update],
  );

  const addCustomGrammar = useCallback(
    (g: CustomGrammar) => update((d) => void d.cGrammar.push(g)),
    [update],
  );

  const addCustomVocab = useCallback(
    (v: CustomVocab) => update((d) => void d.cVocab.push(v)),
    [update],
  );

  const addCustomQuiz = useCallback(
    (q: CustomQuiz) => update((d) => void d.cQuiz.push(q)),
    [update],
  );

  const toggleTheme = useCallback(
    () =>
      update((d) => {
        d.theme = d.theme === "light" ? "dark" : "light";
      }),
    [update],
  );

  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    setState({ ...DEFAULT_STATE, v3: 1 });
  }, []);

  // Loyiha materiali Supabase'ga ko'chirilgan, shuning uchun ikkisini
  // qo'shib bo'lmaydi — har bir so'z ikki marta chiqib ketardi.
  // Supabase asosiy manba, `src/data/` esa zaxira: ulanish bo'lmasa yoki
  // baza bo'sh bo'lsa sayt baribir to'liq ishlaydi.
  const vocab = useMemo(
    () => [
      ...(remote.vocab.length ? remote.vocab : VOCAB),
      // Foydalanuvchi qo'shgan so'zlarga guruhi bo'yicha rasm beriladi.
      ...state.cVocab.map((v) => ({ ...v, im: wordEmoji(v.kr, v.g) })),
    ],
    [state.cVocab, remote.vocab],
  );

  const grammar = useMemo(
    () =>
      withCustom(
        remote.grammar.length ? remote.grammar : GRAMMAR_BASE,
        state.cGrammar,
      ),
    [state.cGrammar, remote.grammar],
  );

  const quizExtra = useMemo(
    () => [...state.cQuiz, ...remote.quiz],
    [state.cQuiz, remote.quiz],
  );

  const grammarCount = grammar.length;

  const writableCount = useMemo(() => writableTotal(vocab), [vocab]);

  const note = useCallback(
    (id: string): GrammarNote => state.gnotes[id] || { exc: [], ex: [] },
    [state.gnotes],
  );

  // Kunlik seriyani ilova ochilganda yangilaymiz.
  useEffect(() => {
    if (!ready) return;
    touchStreak();
    // faqat bir marta, hydrate bo'lgandan keyin
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const value: Store = {
    state,
    ready,
    update,
    addXP,
    touchStreak,
    toggleLetter,
    markGrammarRead,
    setBox,
    toggleMemorized,
    markWritten,
    addGrammarExample,
    addGrammarException,
    addCustomGrammar,
    addCustomVocab,
    addCustomQuiz,
    toggleTheme,
    reset,
    vocab,
    grammar,
    quizExtra,
    grammarCount,
    writableCount,
    level: state.xp >= 1000 ? "A2" : "A1",
    note,
    remoteLoaded,
  };

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore faqat <StoreProvider> ichida ishlaydi");
  return ctx;
}
