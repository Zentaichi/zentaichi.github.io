"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { addToSet, loadAchievements, unlock } from "@/lib/client/achievements";
import { api } from "@/lib/client/api";
import { liveStore } from "@/lib/client/live";
import { visitorId } from "@/lib/client/visitor";
import { AchievementToaster } from "@/components/play/achievement-toaster";

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const TOURIST = ["home", "notes", "toy", "guestbook", "achievements"];

function pageType(path: string) {
  if (path === "/") return "home";
  if (path.startsWith("/blog")) return "notes";
  if (path.startsWith("/play/") && path !== "/play/") return "toy";
  if (path.startsWith("/guestbook")) return "guestbook";
  if (path.startsWith("/achievements")) return "achievements";
  return null;
}

function manilaHour() {
  return Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", hourCycle: "h23" }).format(new Date()));
}

/**
 * Site-wide behaviour that has no visible home of its own: the page-view
 * ping and presence heartbeat, and the achievements that can happen anywhere.
 */
export function SiteRuntime() {
  const pathname = usePathname();

  useEffect(() => {
    loadAchievements();
    const hello = window.setTimeout(() => unlock("hello"), 1800);
    const hour = manilaHour();
    if (hour >= 23 || hour < 5) window.setTimeout(() => unlock("night-owl"), 4000);

    let step = 0;
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      step = key === KONAMI[step] ? step + 1 : key === KONAMI[0] ? 1 : 0;
      if (step === KONAMI.length) {
        step = 0;
        unlock("cheat-code");
        document.documentElement.classList.add("konami");
        window.setTimeout(() => document.documentElement.classList.remove("konami"), 1600);
      }
    };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      if (href.endsWith("resume.pdf")) unlock("paper-trail");
      if (href.startsWith("mailto:")) unlock("say-hi");
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      window.clearTimeout(hello);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  // One hit per page; it also returns the live numbers the widgets show.
  useEffect(() => {
    const type = pageType(pathname);
    if (type && TOURIST.every((t) => addToSet("tourist", type).has(t))) unlock("tourist");

    let cancelled = false;
    void api<{ visits: number; views: number; online: number }>("/hit", { body: { path: pathname, visitor: visitorId() } }).then((result) => {
      if (cancelled) return;
      if (!result.ok) {
        liveStore.set((s) => ({ ...s, status: s.status === "ready" ? "ready" : "offline" }));
        return;
      }
      const key = pathname.endsWith("/") ? pathname : `${pathname}/`;
      liveStore.set((s) => ({
        status: "ready",
        visits: result.data.visits,
        online: result.data.online,
        views: { ...s.views, [key]: result.data.views },
      }));
    });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  // Presence heartbeat, only while the tab is visible.
  useEffect(() => {
    const beat = async () => {
      if (document.visibilityState !== "visible" || liveStore.get().status !== "ready") return;
      const result = await api<{ online: number }>("/presence", { body: { visitor: visitorId() } });
      if (result.ok) liveStore.set((s) => ({ ...s, online: result.data.online }));
    };
    const timer = window.setInterval(beat, 60_000);
    document.addEventListener("visibilitychange", beat);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", beat);
    };
  }, []);

  return <AchievementToaster />;
}
