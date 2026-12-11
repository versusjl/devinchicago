import { useEffect, useState, type SubmitEventHandler } from "react";
import { useMutation } from "convex/react";
import { api, ConvexBoundary, isConvexConfigured } from "../../lib/convex";
import { errorMessage, Honeypot, inputClass, labelClass } from "./formUtils";

const topics = [
  ["general", "General question"],
  ["product", "Showcase a product"],
  ["community", "Partner as a community"],
  ["partnership", "Partnership"],
  ["sponsor", "Sponsorship"],
  ["volunteer", "Volunteer"],
  ["calendar", "Calendar / event updates"],
];

type SubmitArgs = {
  topic: string;
  name: string;
  email: string;
  organization?: string;
  message: string;
  website?: string;
  startedAt: number;
};

function ContactFormView({
  configured,
  onSubmit,
}: {
  configured: boolean;
  onSubmit: (args: SubmitArgs) => Promise<unknown>;
}) {
  const [topic, setTopic] = useState("general");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [startedAt] = useState(() => Date.now());
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("topic");
    if (requested && topics.some(([value]) => value === requested)) setTopic(requested);
  }, []);

  async function handleSubmit(event: Parameters<SubmitEventHandler<HTMLFormElement>>[0]) {
    event.preventDefault();
    setError(undefined);
    if (!configured) {
      setError("The contact form is not connected yet. Please check back soon.");
      return;
    }
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Name, email, and message are required.");
      return;
    }
    setPending(true);
    try {
      await onSubmit({
        topic,
        name,
        email,
        organization: organization || undefined,
        message,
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
        <p className="eyebrow">MESSAGE RECEIVED</p>
        <h2 className="mt-3 text-2xl font-medium tracking-[-0.4px]">Thanks for reaching out.</h2>
        <p className="mt-3 text-sm leading-6 text-[var(--color-muted)]">
          An ambassador will reply to <span className="font-medium text-[var(--color-ink)]">{email}</span> as soon as they can.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <h2 className="text-2xl font-medium tracking-[-0.4px]">Contact the ambassadors</h2>
      <div className="mt-5 grid gap-4">
        <div>
          <label className={labelClass} htmlFor="contact-topic">Topic</label>
          <select id="contact-topic" className={inputClass} value={topic} onChange={(event) => setTopic(event.target.value)}>
            {topics.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="contact-name">Your name</label>
            <input id="contact-name" className={inputClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" autoComplete="name" required />
          </div>
          <div>
            <label className={labelClass} htmlFor="contact-email">Email</label>
            <input id="contact-email" className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required />
          </div>
        </div>
        <div>
          <label className={labelClass} htmlFor="contact-organization">Company, project, or community <span className="text-[var(--color-muted)]">(optional)</span></label>
          <input id="contact-organization" className={inputClass} value={organization} onChange={(event) => setOrganization(event.target.value)} placeholder="Where you build or gather" autoComplete="organization" />
        </div>
        <div>
          <label className={labelClass} htmlFor="contact-message">Message</label>
          <textarea id="contact-message" className={`${inputClass} min-h-32 resize-y`} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Tell us what you're thinking about." required />
        </div>
      </div>
      <Honeypot value={website} onChange={setWebsite} />
      {error && <p className="mt-4 border border-[var(--color-red)] bg-white px-3 py-2 text-sm text-[var(--color-red)]" role="alert">{error}</p>}
      <button type="submit" disabled={pending} className="button-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Sending…" : "Send message"}
      </button>
      <p className="mt-3 text-center text-xs leading-5 text-[var(--color-muted)]">An ambassador will reply personally.</p>
    </form>
  );
}

function ConnectedContactForm() {
  const submitContactMessage = useMutation(api.forms.submitContactMessage);
  return <ContactFormView configured={true} onSubmit={(args) => submitContactMessage(args)} />;
}

export default function ContactForm() {
  if (!isConvexConfigured) {
    return <ContactFormView configured={false} onSubmit={async () => undefined} />;
  }
  return (
    <ConvexBoundary>
      <ConnectedContactForm />
    </ConvexBoundary>
  );
}
