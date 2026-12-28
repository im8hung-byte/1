import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { money } from "@/lib/catalog";
import {
  DEFAULT_PLANT,
  dayOf,
  nid,
  resetPlant,
  savePlant,
  sellOf,
  usePlant,
  type Machine,
  type Plant,
  type PlantCode,
  type StockLine,
} from "@/lib/plant";

export const Route = createFileRoute("/plant")({ component: PlantPage });

const CODES: PlantCode[] = ["SO", "GL", "DR", "SV", "UP", "FL", "RF"];
const NAMES: Record<PlantCode, string> = {
  SO: "Solid",
  GL: "Glass",
  DR: "Door",
  SV: "Service",
  UP: "Upper",
  FL: "Floor",
  RF: "Roof",
};

function PlantPage() {
  const plant = usePlant();
  const day = dayOf(plant.hands, plant);
  const [note, setNote] = useState("");

  function commit(next: Plant) {
    savePlant(next);
    setNote("Saved in this browser. Export the file if you want the same figures on another machine.");
  }

  function loadFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        savePlant(JSON.parse(String(reader.result)));
        setNote("Loaded. The prices on the site now use this file.");
      } catch {
        setNote("That file could not be read.");
      }
    };
    reader.readAsText(file);
  }

  function download() {
    const blob = new Blob([JSON.stringify(plant, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "jacks-hill-plant.json";
    link.click();
  }

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">PLANT</p>
        <h1 className="mt-2 max-w-3xl display text-pine">Change the shop. The prices follow.</h1>
        <p className="mt-4 max-w-2xl text-sage">
          Material, labour, staff, and machines live here. A cassette sells at material plus labour, times the markup. The day can make the smaller of the people and the machines. Tax stays out of the price unless you turn it on.
        </p>
        <p className="mt-4 text-sm text-pine">
          Today: {day.hands} people, {day.people} minutes from them, {day.machines} minutes from the machines. The bench gets {day.minutes}.
        </p>

        <section className="mt-10 grid gap-4 border-t border-line pt-6 md:grid-cols-4">
          <Field label="Markup" value={plant.markup} onChange={(markup) => commit({ ...plant, markup })} />
          <Field label="Minutes a person" value={plant.dayMinutes} onChange={(dayMinutes) => commit({ ...plant, dayMinutes })} />
          <Field label="GCT" value={plant.gct} step="0.001" onChange={(gct) => commit({ ...plant, gct })} />
          <Field label="SCT" value={plant.sct} step="0.001" onChange={(sct) => commit({ ...plant, sct })} />
        </section>
        <label className="mt-4 flex items-center gap-3 text-sm text-pine">
          <input type="checkbox" checked={plant.taxInPrice} onChange={(event) => commit({ ...plant, taxInPrice: event.target.checked })} />
          Put GCT and SCT into the price on the site
        </label>

        <h2 className="mt-12 text-3xl text-pine">Cassettes</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-sage">
              <tr>
                <th className="py-2 pr-3">Piece</th>
                <th className="py-2 pr-3">Material J$</th>
                <th className="py-2 pr-3">Labour J$</th>
                <th className="py-2 pr-3">Minutes</th>
                <th className="py-2">Sells at</th>
              </tr>
            </thead>
            <tbody>
              {CODES.map((code) => (
                <tr key={code} className="border-t border-line">
                  <td className="py-2 pr-3 text-pine">{NAMES[code]}</td>
                  <td className="py-2 pr-3">
                    <Num value={plant.direct[code].material} onChange={(material) => commit({ ...plant, direct: { ...plant.direct, [code]: { ...plant.direct[code], material } } })} />
                  </td>
                  <td className="py-2 pr-3">
                    <Num value={plant.direct[code].labour} onChange={(labour) => commit({ ...plant, direct: { ...plant.direct, [code]: { ...plant.direct[code], labour } } })} />
                  </td>
                  <td className="py-2 pr-3">
                    <Num value={plant.minutes[code]} onChange={(minutes) => commit({ ...plant, minutes: { ...plant.minutes, [code]: minutes } })} />
                  </td>
                  <td className="py-2 text-pine">{money(sellOf(code, plant))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mt-12 text-3xl text-pine">Corners</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field label="6×6 post, J$ each (0 keeps it out of the price)" value={plant.postPrice} onChange={(postPrice) => commit({ ...plant, postPrice })} />
          <Field label="Steel angle, J$ a bar" value={plant.anglePrice} onChange={(anglePrice) => commit({ ...plant, anglePrice })} />
        </div>

        <h2 className="mt-12 text-3xl text-pine">Staff</h2>
        <Rows
          rows={plant.staff}
          onChange={(staff) => commit({ ...plant, staff, hands: Math.max(1, staff.reduce((sum, item) => sum + item.count, 0)) })}
          blank={() => ({ id: nid("staff"), name: "New hands", count: 1, minutes: plant.dayMinutes })}
        />

        <h2 className="mt-12 text-3xl text-pine">Machines</h2>
        <p className="mt-2 max-w-xl text-sm text-sage">Minutes are what that machine can do in a day, times how many you have. The day cannot outrun the machines.</p>
        <Rows
          rows={plant.machines}
          onChange={(machines) => commit({ ...plant, machines })}
          blank={() => ({ id: nid("machine"), name: "New machine", count: 1, minutes: 360 })}
        />

        <h2 className="mt-12 text-3xl text-pine">Materials on hand</h2>
        <p className="mt-2 max-w-xl text-sm text-sage">This is the yard book. It does not replace the cassette material figure above. A price of 0 is not signed.</p>
        <div className="mt-4 grid gap-3">
          {plant.materials.map((item) => (
            <div key={item.id} className="grid gap-2 border-t border-line py-3 md:grid-cols-[2fr_1fr_1fr_1fr_auto]">
              <input className="border border-line px-2 py-2" value={item.name} onChange={(event) => commit({ ...plant, materials: plant.materials.map((row) => (row.id === item.id ? { ...row, name: event.target.value } : row)) })} />
              <input className="border border-line px-2 py-2" value={item.unit} onChange={(event) => commit({ ...plant, materials: plant.materials.map((row) => (row.id === item.id ? { ...row, unit: event.target.value } : row)) })} />
              <Num value={item.price} onChange={(price) => commit({ ...plant, materials: plant.materials.map((row) => (row.id === item.id ? { ...row, price } : row)) })} />
              <Num value={item.onHand} onChange={(onHand) => commit({ ...plant, materials: plant.materials.map((row) => (row.id === item.id ? { ...row, onHand } : row)) })} />
              <button type="button" className="text-sm text-sage" onClick={() => commit({ ...plant, materials: plant.materials.filter((row) => row.id !== item.id) })}>Remove</button>
            </div>
          ))}
          <button
            type="button"
            className="border border-line px-3 py-2 text-sm text-pine"
            onClick={() => commit({ ...plant, materials: [...plant.materials, { id: nid("mat"), name: "New material", unit: "each", price: 0, onHand: 0 }] })}
          >
            Add a material
          </button>
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <button type="button" className="bg-pine px-4 py-3 text-sm text-cream" onClick={download}>Export the plant</button>
          <label className="border border-line px-4 py-3 text-sm text-pine">
            Import a plant
            <input type="file" accept="application/json" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (file) loadFile(file); }} />
          </label>
          <button type="button" className="border border-line px-4 py-3 text-sm text-pine" onClick={() => { resetPlant(); setNote("Back to the published figures."); }}>Reset</button>
        </div>
        {note ? <p className="mt-4 text-sm text-pine">{note}</p> : null}
        <p className="mt-6 text-xs text-sage">Published markup {DEFAULT_PLANT.markup}. Reset returns to it. The file you export is the whole setting.</p>
      </div>
    </Shell>
  );
}

function Field({ label, value, onChange, step = "1" }: { label: string; value: number; onChange: (value: number) => void; step?: string }) {
  return (
    <label className="text-sm text-sage">
      {label}
      <Num value={value} step={step} onChange={onChange} />
    </label>
  );
}

function Num({ value, onChange, step = "1" }: { value: number; onChange: (value: number) => void; step?: string }) {
  return (
    <input
      className="mt-1 w-full border border-line bg-white px-2 py-2 text-pine"
      type="number"
      step={step}
      value={Number.isFinite(value) ? value : 0}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  );
}

function Rows({ rows, onChange, blank }: { rows: Array<Machine | StockLine | { id: string; name: string; count: number; minutes: number }>; onChange: (rows: Machine[]) => void; blank: () => Machine }) {
  return (
    <div className="mt-4 grid gap-3">
      {rows.map((item) => (
        <div key={item.id} className="grid gap-2 border-t border-line py-3 md:grid-cols-[2fr_1fr_1fr_auto]">
          <input className="border border-line px-2 py-2" value={item.name} onChange={(event) => onChange(rows.map((row) => (row.id === item.id ? { ...row, name: event.target.value } : row)) as Machine[])} />
          <Num value={"count" in item ? item.count : 0} onChange={(count) => onChange(rows.map((row) => (row.id === item.id ? { ...row, count } : row)) as Machine[])} />
          <Num value={"minutes" in item ? item.minutes : 0} onChange={(minutes) => onChange(rows.map((row) => (row.id === item.id ? { ...row, minutes } : row)) as Machine[])} />
          <button type="button" className="text-sm text-sage" onClick={() => onChange(rows.filter((row) => row.id !== item.id) as Machine[])}>Remove</button>
        </div>
      ))}
      <button type="button" className="border border-line px-3 py-2 text-sm text-pine" onClick={() => onChange([...rows, blank()] as Machine[])}>Add</button>
    </div>
  );
}
