import { useState, type SubmitEventHandler } from "react";
import { useMutation } from "convex/react";
import { api, ConvexBoundary, isConvexConfigured } from "../../lib/convex";
import { errorMessage, Honeypot, inputClass, labelClass } from "./formUtils";

const interests = [
  "Attend meetups",
  "Build with Devin",
  "Speak someday",
  "Volunteer",
  "Partner or sponsor",
];

type SubmitArgs = {
  name: string;
  email: string;
  interest?: string;
  note?: string;
  website?: string;
  startedAt: number;
};

function JoinFormView({
  configured,
  onSubmit,
}: {
  configured: boolean;
  onSubmit: (args: SubmitArgs) => Promise<unknown>;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [interest, setInterest] = useState(interests[0]);
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState("");
  const [startedAt] = useState(() => Date.now());
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: Parameters<SubmitEventHandler<HTMLFormElement>>[0]) {
    event.preventDefault();
    setError(undefined);
    if (!configured) {
      setError("The community signup form is not connected yet. Please check back soon.");
      return;
    }
    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }
    setPending(true);
    try {
      await onSubmit({
        name,
        email,
        interest,
        note: note || undefined,
        website: website || undefined,
        startedAt,
      });
      setSuccess(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPending(false);
    }
  }

  if (success) {
    return (
      <div className="border border-[var(--color-blue)] bg-[var(--color-blue-soft)] p-5">
        <p className="eyebrow">WELCOME IN</p>
        <h2 className="mt-3 text-2xl font-medium tracking-[-0.4px]">You're on the community list.</h2>
        <p className="mt-3 text-sm leading-6 text-[var(--color-muted)]">
          We'll send event updates and community details to <span className="font-medium text-[var(--color-ink)]">{email}</span>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <h2 className="text-2xl font-medium tracking-[-0.4px]">Join the community</h2>
      <div className="mt-5 grid gap-4">
        <div>
          <label className={labelClass} htmlFor="join-name">Your name</label>
          <input id="join-name" className={inputClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" autoComplete="name" required />
        </div>
        <div>
          <label className={labelClass} htmlFor="join-email">Email</label>
          <input id="join-email" className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required />
        </div>
        <div>
          <label className={labelClass} htmlFor="join-interest">What brings you here?</label>
          <select id="join-interest" className={inputClass} value={interest} onChange={(event) => setInterest(event.target.value)}>
            {interests.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="join-note">Anything we should know? <span className="text-[var(--color-muted)]">(optional)</span></label>
          <textarea id="join-note" className={`${inputClass} min-h-24 resize-y`} value={note} onChange={(event) => setNote(event.target.value)} placeholder="What you build, what you want to learn, or how you'd like to help" />
        </div>
      </div>
      <Honeypot value={website} onChange={setWebsite} />
      {error && <p className="mt-4 border border-[var(--color-red)] bg-white px-3 py-2 text-sm text-[var(--color-red)]" role="alert">{error}</p>}
      <button type="submit" disabled={pending} className="button-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Joining…" : "Join Devin Chicago"}
      </button>
      <p className="mt-3 text-center text-xs leading-5 text-[var(--color-muted)]">Free to join. Open to every level.</p>
    </form>
  );
}

function ConnectedJoinForm() {
  const submitCommunityJoin = useMutation(api.forms.submitCommunityJoin);
  return <JoinFormView configured={true} onSubmit={(args) => submitCommunityJoin(args)} />;
}

export default function JoinForm() {
  if (!isConvexConfigured) {
    return <JoinFormView configured={false} onSubmit={async () => undefined} />;
  }
  return (
    <ConvexBoundary>
      <ConnectedJoinForm />
    </ConvexBoundary>
  );
}
