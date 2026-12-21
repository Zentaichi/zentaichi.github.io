"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Cat, Dog, Heart } from "lucide-react";
import { api } from "@/lib/client/api";
import { unlock } from "@/lib/client/achievements";

type Animal = "dog" | "cat";
interface Burst {
  key: number;
  animal: Animal;
  x: number;
}

const format = new Intl.NumberFormat("en-US");

/** Pet the dog, pet the cat. Pets are batched and added to a site-wide tally. */
export function PetsWidget({ style }: { style?: CSSProperties }) {
  const [totals, setTotals] = useState<{ dog: number; cat: number } | null>(null);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [wiggle, setWiggle] = useState<Animal | null>(null);
  const pending = useRef({ dog: 0, cat: 0 });
  const petted = useRef(new Set<Animal>());
  const seq = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    void api<{ dog: number; cat: number }>("/pets").then((r) => r.ok && setTotals(r.data));
    const flush = () => {
      const batch = pending.current;
      if (!batch.dog && !batch.cat) return;
      pending.current = { dog: 0, cat: 0 };
      void api<{ dog: number; cat: number }>("/pets", { body: batch, keepalive: true }).then((r) => {
        if (r.ok) setTotals(r.data);
      });
    };
    const onHide = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onHide);
    timer.current = window.setInterval(flush, 4500);
    return () => {
      flush();
      window.clearInterval(timer.current);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);

  const pet = (animal: Animal) => {
    if (pending.current[animal] < 30) pending.current[animal] += 1;
    setTotals((t) => (t ? { ...t, [animal]: t[animal] + 1 } : t));
    const key = ++seq.current;
    setBursts((b) => [...b.slice(-6), { key, animal, x: Math.round(Math.random() * 24 - 12) }]);
    window.setTimeout(() => setBursts((b) => b.filter((item) => item.key !== key)), 900);
    setWiggle(animal);
    window.setTimeout(() => setWiggle((w) => (w === animal ? null : w)), 420);
    petted.current.add(animal);
    if (petted.current.size === 2) unlock("pet-tax");
  };

  const total = totals ? totals.dog + totals.cat : null;

  return (
    <div className="w pets-widget" data-widget="pets" data-label="Pets" style={style}>
      <div className="pets">
        {(["dog", "cat"] as const).map((animal) => (
          <button
            key={animal}
            type="button"
            className="pet"
            data-wiggle={wiggle === animal ? "" : undefined}
            onClick={() => pet(animal)}
            aria-label={`Pet the ${animal}`}
          >
            {animal === "dog" ? <Dog size={26} strokeWidth={1.9} aria-hidden="true" /> : <Cat size={26} strokeWidth={1.9} aria-hidden="true" />}
            {bursts
              .filter((b) => b.animal === animal)
              .map((b) => (
                <Heart key={b.key} className="pet-heart" size={14} strokeWidth={0} fill="currentColor" style={{ "--x": `${b.x}px` } as CSSProperties} aria-hidden="true" />
              ))}
          </button>
        ))}
      </div>
      <p className="w-caption" aria-live="polite">
        {total === null ? "Go on, pet them" : `${format.format(total)} pets so far`}
      </p>
    </div>
  );
}
