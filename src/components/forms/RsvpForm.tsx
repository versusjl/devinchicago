import { useState, type SubmitEventHandler } from "react";
import { useMutation } from "convex/react";
import { api, ConvexBoundary, isConvexConfigured } from "../../lib/convex";
import { errorMessage, Honeypot, inputClass, labelClass } from "./formUtils";

type Props = {
  eventSlug: string;
  eventTitle: string;
  eventDate: string;
};

type SubmitArgs = {
  eventSlug: string;
  eventTitle: string;
  eventDate: string;
  name: string;
  email: string;
  note?: string;
  website?: string;
  startedAt: number;
};

function RsvpFormView({
  eventSlug,
  eventTitle,
  eventDate,
  configured,
  onSubmit,
}: Props & {
  configured: boolean;
  onSubmit: (args: SubmitArgs) => Promise<unknown>;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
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
      setError("The RSVP form is not connected yet. Please check back soon.");
      return;
    }
    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }
    setPending(true);
    try {
      await onSubmit({
        eventSlug,
        eventTitle,
        eventDate,
        name,
        email,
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
        <p className="eyebrow">RSVP RECEIVED</p>
        <h2 className="mt-3 text-2xl font-medium tracking-[-0.4px]">You're on the list.</h2>
        <p className="mt-3 text-sm leading-6 text-[var(--color-muted)]">
          We'll email the address and any event updates to <span className="font-medium text-[var(--color-ink)]">{email}</span>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <p className="eyebrow">RSVP · FREE</p>
      <h2 className="mt-3 text-2xl font-medium tracking-[-0.4px]">Save your seat</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">{eventTitle} · {eventDate}</p>
      <div className="mt-6 grid gap-4">
        <div>
          <label className={labelClass} htmlFor="rsvp-name">Your name</label>
          <input id="rsvp-name" className={inputClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" autoComplete="name" required />
        </div>
        <div>
          <label className={labelClass} htmlFor="rsvp-email">Email</label>
          <input id="rsvp-email" className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required />
        </div>
        <div>
          <label className={labelClass} htmlFor="rsvp-note">Anything we should know? <span className="text-[var(--color-muted)]">(optional)</span></label>
          <textarea id="rsvp-note" className={`${inputClass} min-h-24 resize-y`} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Questions, accessibility needs, or what you're hoping to learn" />
        </div>
      </div>
      <Honeypot value={website} onChange={setWebsite} />
      {error && <p className="mt-4 border border-[var(--color-red)] bg-white px-3 py-2 text-sm text-[var(--color-red)]" role="alert">{error}</p>}
      <button type="submit" disabled={pending} className="button-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Sending…" : "RSVP, it's free"}
      </button>
      <p className="mt-3 text-center text-xs leading-5 text-[var(--color-muted)]">We'll email the address when you RSVP.</p>
    </form>
  );
}

function ConnectedRsvpForm(props: Props) {
  const submitRsvp = useMutation(api.forms.submitRsvp);
  return <RsvpFormView {...props} configured={true} onSubmit={(args) => submitRsvp(args)} />;
}

export default function RsvpForm(props: Props) {
  if (!isConvexConfigured) {
    return <RsvpFormView {...props} configured={false} onSubmit={async () => undefined} />;
  }
  return (
    <ConvexBoundary>
      <ConnectedRsvpForm {...props} />
    </ConvexBoundary>
  );
}
