import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Field, Shell, controlClass } from "@/components/shell";
import { currentUser, useDesk } from "@/lib/desk";

export const Route = createFileRoute("/enter")({ component: EnterPage });

function EnterPage() {
  const users = useDesk((state) => state.users ?? []);
  const sessionId = useDesk((state) => state.sessionId);
  const createFounder = useDesk((state) => state.createFounder);
  const openCustomer = useDesk((state) => state.openCustomer);
  const signIn = useDesk((state) => state.signIn);
  const signOut = useDesk((state) => state.signOut);
  const user = currentUser({ users, sessionId });
  const founderExists = users.some((item) => item.role === "founder");
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const [seat, setSeat] = useState(false);

  async function submit() {
    const result = founderExists ? (seat ? await openCustomer(name, email, password) : await signIn(email, password)) : await createFounder(name, email, password);
    setError(result);
    if (!result) void navigate({ to: founderExists ? "/account" : "/desk" });
  }

  return (
    <Shell>
      <div className="mx-auto max-w-xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">ENTER</p>
        <h1 className="mt-2 display text-pine">{founderExists ? (seat ? "Open your seat" : "Sign in") : "Open the founder account"}</h1>
        <p className="mt-4 text-sage">
          {founderExists
            ? seat
              ? "A customer seat can ask for a house. It does not open the desk, and it does not take a payment."
              : "Founder, staff, and customer use the same door. The seat decides what opens."
            : "The first account is the founder. Choose a password of at least 8 characters. It is stored as a hash."}
        </p>
        {user ? (
          <div className="mt-8 border border-line bg-paper p-5 text-sm">
            <p>
              Signed in as {user.name}, {user.role}.
            </p>
            <button type="button" className="mt-4 border border-line px-3 py-2" onClick={() => signOut()}>
              Sign out
            </button>
          </div>
        ) : (
          <form className="mt-8 grid gap-4" onSubmit={(event) => event.preventDefault()}>
            {error ? <p className="border border-brass bg-paper p-3 text-sm text-brass">{error}</p> : null}
            {founderExists ? (
              <div className="flex gap-2 text-sm">
                <button type="button" className={`border px-3 py-2 ${seat ? "border-line text-sage" : "border-pine bg-pine text-cream"}`} onClick={() => setSeat(false)}>I have a seat</button>
                <button type="button" className={`border px-3 py-2 ${seat ? "border-pine bg-pine text-cream" : "border-line text-sage"}`} onClick={() => setSeat(true)}>I am new</button>
              </div>
            ) : null}
            {founderExists && !seat ? null : (
              <Field label="Name">
                <input className={controlClass} value={name} onChange={(event) => setName(event.target.value)} required />
              </Field>
            )}
            <Field label="Email">
              <input className={controlClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </Field>
            <Field label="Password">
              <input className={controlClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            </Field>
            <button type="button" className="bg-pine px-4 py-3 text-sm text-cream" onClick={() => void submit()}>
              {founderExists ? (seat ? "Open my seat" : "Sign in") : "Create the founder"}
            </button>
          </form>
        )}
        <Link to="/help" className="mt-6 inline-block text-sm text-pine">
          How the seats work
        </Link>
      </div>
    </Shell>
  );
}
