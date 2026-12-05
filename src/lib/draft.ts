"use client";

import { useEffect, useRef, useState } from "react";
import { db, type CaseDraft } from "./db";
import { makeId, useAppStore } from "./store";

const TAB_KEY = "fa_tab_id";
const ALIVE_PREFIX = "fa_alive_";
const ALIVE_EVERY_MS = 5000;
const ALIVE_STALE_MS = 20000;
const DRAFT_MAX_AGE_MS = 7 * 24 * 3600 * 1000;
const SAVE_DEBOUNCE_MS = 700;

export interface OrphanDraft {
  tabId: string;
  updatedAt: number;
  patientName: string;
}

/**
 * Crash/reload-safe drafts, isolated per browser tab.
 *
 * - Every keystroke is mirrored (debounced) to IndexedDB under this tab's id.
 * - A reload (or iOS discarding a background tab) restores the exact draft.
 * - A draft left by a tab that died is offered for recovery in a new tab.
 * - Tabs never share a draft, so concurrent users on one device cannot clobber
 *   each other's in-progress work.
 */
export function useDraftAutosave() {
  const [restored, setRestored] = useState(false);
  const [orphans, setOrphans] = useState<OrphanDraft[]>([]);
  const baselineRef = useRef<unknown>(null);

  useEffect(() => {
    let disposed = false;
    const previousId = sessionStorage.getItem(TAB_KEY);
    const tabId = makeId("tab");
    sessionStorage.setItem(TAB_KEY, tabId);

    const beat = () => {
      try {
        localStorage.setItem(ALIVE_PREFIX + tabId, String(Date.now()));
      } catch {}
    };
    beat();
    const beatTimer = window.setInterval(beat, ALIVE_EVERY_MS);

    const writeDraft = async () => {
      const s = useAppStore.getState();
      if (s.activeCase === baselineRef.current) return; // nothing typed yet
      const draft: CaseDraft = {
        tabId,
        updatedAt: Date.now(),
        activeCaseId: s.activeCaseId,
        activeCaseVersion: s.activeCaseVersion,
        activeTab: s.activeTab,
        activeConsentId: s.activeConsentId,
        activeCase: s.activeCase,
      };
      try {
        await db.drafts.put(draft);
      } catch {}
    };

    let didRestore = false;
    (async () => {
      // 1) Restore this tab's own draft after a reload.
      try {
        if (previousId) {
          const prev = await db.drafts.get(previousId);
          if (prev && !disposed) {
            useAppStore
              .getState()
              .loadCase(prev.activeCaseId, prev.activeCase, prev.activeCaseVersion);
            useAppStore.setState({
              activeTab: prev.activeTab,
              activeConsentId:
                prev.activeCase.consents.find((c) => c.id === prev.activeConsentId)?.id ??
                prev.activeCase.consents[0]?.id ??
                "",
            });
            await db.drafts.delete(previousId);
            localStorage.removeItem(ALIVE_PREFIX + previousId);
            didRestore = true;
            setRestored(true);
          }
        }
      } catch {}
      // A restored draft is *unsaved* work: keep it as a draft under the new tab id.
      baselineRef.current = didRestore ? null : useAppStore.getState().activeCase;
      if (didRestore) await writeDraft();

      // 2) Find drafts from tabs that died, and prune very old ones.
      try {
        const all = await db.drafts.toArray();
        const now = Date.now();
        const orphanList: OrphanDraft[] = [];
        for (const d of all) {
          if (d.tabId === tabId) continue;
          const alive = Number(localStorage.getItem(ALIVE_PREFIX + d.tabId) || 0);
          if (now - d.updatedAt > DRAFT_MAX_AGE_MS) {
            await db.drafts.delete(d.tabId);
            localStorage.removeItem(ALIVE_PREFIX + d.tabId);
            continue;
          }
          if (now - alive > ALIVE_STALE_MS) {
            orphanList.push({
              tabId: d.tabId,
              updatedAt: d.updatedAt,
              patientName: d.activeCase?.patient?.name?.trim() || "Unnamed patient",
            });
          }
        }
        if (!disposed) setOrphans(orphanList.sort((a, b) => b.updatedAt - a.updatedAt));
      } catch {}
    })();

    let timer: number | undefined;
    const unsub = useAppStore.subscribe((state, prev) => {
      if (
        state.activeCase === prev.activeCase &&
        state.activeCaseId === prev.activeCaseId &&
        state.activeCaseVersion === prev.activeCaseVersion
      )
        return;
      // A saved/loaded/reset case becomes the new baseline only through explicit calls;
      // here we just debounce-write whatever is on screen.
      window.clearTimeout(timer);
      timer = window.setTimeout(writeDraft, SAVE_DEBOUNCE_MS);
    });

    // loadCase()/resetAll() announce a new clean baseline (nothing unsaved yet).
    const onBaseline = () => {
      baselineRef.current = useAppStore.getState().activeCase;
      window.clearTimeout(timer);
      void db.drafts.delete(tabId).catch(() => {});
    };
    window.addEventListener("fa:case-baseline", onBaseline);

    const flush = () => {
      window.clearTimeout(timer);
      void writeDraft();
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", flush);

    return () => {
      disposed = true;
      window.clearInterval(beatTimer);
      window.clearTimeout(timer);
      unsub();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("fa:case-baseline", onBaseline);
    };
  }, []);

  const recoverOrphan = async (tabId: string) => {
    try {
      const d = await db.drafts.get(tabId);
      if (!d) return;
      useAppStore.getState().loadCase(d.activeCaseId, d.activeCase, d.activeCaseVersion);
      await db.drafts.delete(tabId);
      localStorage.removeItem(ALIVE_PREFIX + tabId);
      setOrphans((o) => o.filter((x) => x.tabId !== tabId));
    } catch {}
  };

  const discardOrphan = async (tabId: string) => {
    try {
      await db.drafts.delete(tabId);
      localStorage.removeItem(ALIVE_PREFIX + tabId);
    } catch {}
    setOrphans((o) => o.filter((x) => x.tabId !== tabId));
  };

  return {
    restored,
    dismissRestored: () => setRestored(false),
    orphans,
    recoverOrphan,
    discardOrphan,
  };
}
