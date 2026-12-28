import { useEffect, useSyncExternalStore } from "react";

export type PlantCode = "SO" | "GL" | "DR" | "SV" | "UP" | "FL" | "RF";

export type Crew = { id: string; name: string; count: number; minutes: number };
export type Machine = { id: string; name: string; count: number; minutes: number };
export type StockLine = { id: string; name: string; unit: string; price: number; onHand: number };

export type Direct = Record<PlantCode, { material: number; labour: number }>;

export type Plant = {
  markup: number;
  dayMinutes: number;
  hands: number;
  gct: number;
  sct: number;
  taxInPrice: boolean;
  postPrice: number;
  anglePrice: number;
  direct: Direct;
  minutes: Record<PlantCode, number>;
  staff: Crew[];
  machines: Machine[];
  materials: StockLine[];
};

export const PLANT_KEY = "jh.plant.1";

const CODES: PlantCode[] = ["SO", "GL", "DR", "SV", "UP", "FL", "RF"];

export const DEFAULT_PLANT: Plant = {
  markup: 2,
  dayMinutes: 360,
  hands: 2,
  gct: 0.165,
  sct: 0.25,
  taxInPrice: false,
  postPrice: 0,
  anglePrice: 10937.38,
  direct: {
    SO: { material: 17731.02, labour: 5900 },
    GL: { material: 41800, labour: 9100 },
    DR: { material: 48500, labour: 11800 },
    SV: { material: 25000, labour: 7600 },
    UP: { material: 9800, labour: 3700 },
    FL: { material: 17731.02, labour: 5900 },
    RF: { material: 9146.96, labour: 5900 },
  },
  minutes: { SO: 162, GL: 240, DR: 276, SV: 204, UP: 90, FL: 162, RF: 162 },
  staff: [{ id: "makers", name: "Makers", count: 2, minutes: 360 }],
  machines: [{ id: "bench", name: "Bench", count: 1, minutes: 720 }],
  materials: [
    { id: "stud", name: "2×4×16 treated", unit: "stick", price: 2317.5, onHand: 0 },
    { id: "ply", name: "3/4 plywood sheet", unit: "sheet", price: 0, onHand: 0 },
    { id: "zinc", name: "Zinc sheet, 10 ft", unit: "sheet", price: 2575, onHand: 0 },
    { id: "angle", name: "Steel angle 2×1/4, 6 m", unit: "bar", price: 10937.38, onHand: 0 },
    { id: "post", name: "6×6 post, or 5×5 if that is the stick", unit: "post", price: 0, onHand: 0 },
  ],
};

let plant: Plant = DEFAULT_PLANT;
let booted = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function num(value: unknown, fallback: number) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function rows<T extends { id: string }>(value: unknown, fallback: T[], fill: (row: Record<string, unknown>, index: number) => T): T[] {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  return value.slice(0, 40).map((row, index) => fill((row ?? {}) as Record<string, unknown>, index));
}

export function sanitizePlant(raw: unknown): Plant {
  const source = (raw ?? {}) as Partial<Plant>;
  const direct = {} as Direct;
  const minutes = {} as Record<PlantCode, number>;
  for (const code of CODES) {
    const row = (source.direct?.[code] ?? DEFAULT_PLANT.direct[code]) as { material?: unknown; labour?: unknown };
    direct[code] = {
      material: Math.max(0, num(row.material, DEFAULT_PLANT.direct[code].material)),
      labour: Math.max(0, num(row.labour, DEFAULT_PLANT.direct[code].labour)),
    };
    minutes[code] = Math.max(1, num(source.minutes?.[code], DEFAULT_PLANT.minutes[code]));
  }
  return {
    markup: Math.min(6, Math.max(1, num(source.markup, 2))),
    dayMinutes: Math.min(720, Math.max(60, num(source.dayMinutes, 360))),
    hands: Math.min(80, Math.max(1, Math.floor(num(source.hands, 2)))),
    gct: Math.min(0.5, Math.max(0, num(source.gct, 0.165))),
    sct: Math.min(0.5, Math.max(0, num(source.sct, 0.25))),
    taxInPrice: Boolean(source.taxInPrice),
    postPrice: Math.max(0, num(source.postPrice, 0)),
    anglePrice: Math.max(0, num(source.anglePrice, 10937.38)),
    direct,
    minutes,
    staff: rows(source.staff, DEFAULT_PLANT.staff, (row, index) => ({
      id: String(row.id || `staff-${index}`),
      name: String(row.name || "Staff").slice(0, 40),
      count: Math.min(40, Math.max(0, Math.floor(num(row.count, 1)))),
      minutes: Math.min(720, Math.max(0, num(row.minutes, 360))),
    })),
    machines: rows(source.machines, DEFAULT_PLANT.machines, (row, index) => ({
      id: String(row.id || `machine-${index}`),
      name: String(row.name || "Machine").slice(0, 40),
      count: Math.min(20, Math.max(0, Math.floor(num(row.count, 1)))),
      minutes: Math.min(1440, Math.max(0, num(row.minutes, 360))),
    })),
    materials: rows(source.materials, DEFAULT_PLANT.materials, (row, index) => ({
      id: String(row.id || `mat-${index}`),
      name: String(row.name || "Material").slice(0, 60),
      unit: String(row.unit || "each").slice(0, 20),
      price: Math.max(0, num(row.price, 0)),
      onHand: Math.max(0, num(row.onHand, 0)),
    })),
  };
}

export function readPlant() {
  return booted ? plant : DEFAULT_PLANT;
}

export function subscribePlant(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function bootPlant() {
  if (booted || typeof localStorage === "undefined") return;
  booted = true;
  try {
    const saved = localStorage.getItem(PLANT_KEY);
    if (saved) plant = sanitizePlant(JSON.parse(saved));
  } catch {
    plant = DEFAULT_PLANT;
  }
  emit();
}

export function savePlant(next: Plant) {
  plant = sanitizePlant(next);
  booted = true;
  try {
    localStorage.setItem(PLANT_KEY, JSON.stringify(plant));
  } catch {
    /* a full browser store must not stop the desk */
  }
  emit();
}

export function resetPlant() {
  savePlant(DEFAULT_PLANT);
}

export function sellOf(code: PlantCode, source = readPlant()) {
  const row = source.direct[code];
  const net = Math.round((row.material + row.labour) * source.markup);
  if (!source.taxInPrice) return net;
  return Math.round(net * (1 + source.gct) * (1 + source.sct));
}

export function dayOf(hands?: number, source = readPlant()) {
  const crew = Math.max(1, Math.min(80, Math.floor(hands ?? source.hands)));
  const people = crew * source.dayMinutes;
  const machines = source.machines.reduce((sum, item) => sum + item.count * item.minutes, 0);
  const minutes = machines > 0 ? Math.min(people, machines) : people;
  return { hands: crew, minutes, people, machines };
}

export function usePlant() {
  useEffect(() => {
    bootPlant();
  }, []);
  return useSyncExternalStore(subscribePlant, readPlant, () => DEFAULT_PLANT);
}

export function nid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}
