import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Field, Shell, controlClass } from "@/components/shell";
import { useDesk } from "@/lib/desk";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const signIn = useDesk((state) => state.signIn);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  return (
    <Shell>
      <form
        className="mx-auto max-w-md px-5 py-16"
        onSubmit={(event) => {
          event.preventDefault();
          void signIn(email, password).then((result) => {
            setError(result);
            if (!result) void navigate({ to: "/office" });
          });
        }}
      >
        <p className="text-xs tracking-[0.22em] text-sage">JACK’S HILL</p>
        <h1 className="mt-2 display text-pine">Sign in</h1>
        <Field label="Email">
          <input className={controlClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </Field>
        <Field label="Password">
          <input className={controlClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </Field>
        {error ? <p className="text-sm text-pine">{error}</p> : null}
        <button className="mt-4 bg-pine px-4 py-3 text-sm text-cream" type="submit">Continue</button>
      </form>
    </Shell>
  );
}
