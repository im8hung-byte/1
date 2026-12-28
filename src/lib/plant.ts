import { useEffect, useSyncExternalStore } from "react";
import { DOOR_COST, GLAZED_COST, SOLID_COST, UPPER_COST } from "@/lib/works";
import { scaleOrBase } from "@/lib/scale";
import { BENCH_MINUTES, labourOf, type BenchCode } from "@/lib/labour";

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
  scale: number;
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
  gct: 0.15,
  sct: 0,
  taxInPrice: false,
  postPrice: 16495,
  anglePrice: 10937.38,
  scale: 100,
  direct: {
    SO: { material: SOLID_COST, labour: labourOf("SO") },
    GL: { material: GLAZED_COST, labour: labourOf("GL") },
    DR: { material: DOOR_COST, labour: labourOf("DR") },
    SV: { material: SOLID_COST, labour: labourOf("SV") },
    UP: { material: UPPER_COST, labour: labourOf("UP") },
    FL: { material: SOLID_COST, labour: labourOf("FL") },
    RF: { material: 9146.96, labour: labourOf("RF") },
  },
  minutes: { ...BENCH_MINUTES },
  staff: [{ id: "makers", name: "Makers", count: 2, minutes: 360 }],
  machines: [{ id: "bench", name: "Bench", count: 1, minutes: 720 }],
  materials: [
    { id: "stud", name: "2×4×16 treated", unit: "stick", price: 2317.5, onHand: 0 },
    { id: "ply", name: "3/4 treated sheathing, Home Depot ×3", unit: "sheet", price: 30029.66, onHand: 0 },
    { id: "zinc", name: "Zinc sheet, 10 ft", unit: "sheet", price: 2575, onHand: 0 },
    { id: "angle", name: "Steel angle 2×1/4, 6 m", unit: "bar", price: 10937.38, onHand: 0 },
    { id: "post", name: "Greenwood 3×3 hollow section, 10 gauge", unit: "length", price: 16495, onHand: 0 },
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
    gct: Math.min(0.5, Math.max(0, num(source.gct, 0.15))),
    sct: Math.min(0.5, Math.max(0, num(source.sct, 0))),
    taxInPrice: Boolean(source.taxInPrice),
    postPrice: Math.max(0, num(source.postPrice, DEFAULT_PLANT.postPrice)),
    anglePrice: Math.max(0, num(source.anglePrice, 10937.38)),
    scale: scaleOrBase(source.scale),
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
    if (saved) {
      plant = sanitizePlant(JSON.parse(saved));
      const ply = plant.materials.find((item) => item.id === "ply");
      if (ply && ply.name.includes("no printed price") && ply.price === 0) {
        ply.name = "3/4 treated sheathing, Home Depot ×3";
        ply.unit = "sheet";
        ply.price = 30029.66;
      }
      const post = plant.materials.find((item) => item.id === "post");
      if (post && (post.name.includes("Tank-Weld") || post.name.includes("6×6") || post.name.includes("5×5") || post.name.includes("K-Ban") || post.price === 12852)) {
        post.name = "Greenwood 3×3 hollow section, 10 gauge";
        post.unit = "length";
        post.price = 16495;
        plant.postPrice = 16495;
      }
      if (plant.direct.GL.material === 41800) plant.direct.GL.material = GLAZED_COST;
      if (plant.direct.DR.material === 48500) plant.direct.DR.material = DOOR_COST;
      if (plant.direct.SO.material === 17731.02) plant.direct.SO.material = SOLID_COST;
      if (plant.direct.FL.material === 17731.02) plant.direct.FL.material = SOLID_COST;
      if (plant.direct.SV.material === 25000) plant.direct.SV.material = SOLID_COST;
      if (plant.direct.UP.material === 9800) plant.direct.UP.material = UPPER_COST;
      const oldLabour: Record<BenchCode, number> = { SO: 5900, GL: 9100, DR: 11800, SV: 7600, UP: 3700, FL: 5900, RF: 5900 };
      const minimumLabour: Record<BenchCode, number> = { SO: 1289.73, GL: 1910.72, DR: 2197.32, SV: 1624.11, UP: 716.52, FL: 1289.73, RF: 1289.73 };
      for (const code of Object.keys(oldLabour) as BenchCode[]) {
        if (plant.direct[code].labour === oldLabour[code] || plant.direct[code].labour === minimumLabour[code]) plant.direct[code].labour = labourOf(code);
      }
      if (plant.gct === 0.165 && plant.sct === 0.25) {
        plant.gct = 0.15;
        plant.sct = 0;
      }
    }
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
  const net = Math.round((row.material + row.labour) * 2);
  const priced = Math.round((net * scaleOrBase(source.scale)) / 100);
  return priced;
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
