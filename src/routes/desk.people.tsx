import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Field, controlClass } from "@/components/shell";
import { DUTIES } from "@/lib/duties";
import { currentUser, useDesk } from "@/lib/desk";

export const Route = createFileRoute("/desk/people")({ component: PeoplePage });

function PeoplePage() {
  const users = useDesk((state) => state.users ?? []);
  const sessionId = useDesk((state) => state.sessionId);
  const addUser = useDesk((state) => state.addUser);
  const setTaxPercent = useDesk((state) => state.setTaxPercent);
  const taxPercent = useDesk((state) => state.taxPercent ?? 0);
  const user = currentUser({ users, sessionId });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"staff" | "customer">("staff");
  const [error, setError] = useState("");

  if (user?.role !== "founder") {
    return <p className="text-sm text-sage">Only the founder adds a person or sets the tax percent.</p>;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <ul className="grid gap-2">
        {users.map((item) => (
          <li key={item.id} className="flex justify-between border border-line bg-paper p-4 text-sm">
            <span>
              {item.name} · {item.email}
            </span>
            <span className="capitalize text-sage">{item.role}</span>
          </li>
        ))}
      </ul>
      <form
        className="grid h-fit gap-4 border border-line bg-paper p-5"
        onSubmit={(event) => {
          event.preventDefault();
          void addUser(name, email, password, role).then((result) => {
            setError(result);
            if (!result) {
              setName("");
              setEmail("");
              setPassword("");
            }
          });
        }}
      >
        <h2 className="text-2xl text-pine">Add a seat</h2>
        {error ? <p className="text-sm text-brass">{error}</p> : null}
        <Field label="Name">
          <input className={controlClass} value={name} onChange={(event) => setName(event.target.value)} required />
        </Field>
        <Field label="Email">
          <input className={controlClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </Field>
        <Field label="Password">
          <input className={controlClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </Field>
        <Field label="Seat">
          <select className={controlClass} value={role} onChange={(event) => setRole(event.target.value as "staff" | "customer")}>
            <option value="staff">Staff</option>
            <option value="customer">Customer</option>
          </select>
        </Field>
        <button type="submit" className="bg-pine px-3 py-3 text-sm text-cream">
          Add
        </button>
        <Field label="Tax percent on an invoice">
          <input
            className={controlClass}
            type="number"
            min={0}
            max={30}
            value={taxPercent}
            onChange={(event) => setError(setTaxPercent(Number(event.target.value)))}
          />
        </Field>
        <p className="text-sm text-sage">15 is GCT. It does not charge a card.</p>
      </form>
      <ul className="divide-y divide-line text-sm lg:col-span-2">
        {DUTIES.map((row) => (
          <li key={row.duty} className="grid gap-1 py-3 md:grid-cols-[140px_120px_1fr]">
            <span className="text-pine">{row.duty}</span>
            <span className="text-sage">{row.seat}</span>
            <span>{row.holds}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
