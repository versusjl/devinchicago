import { useState, type SubmitEventHandler } from "react";
import { useMutation } from "convex/react";
import { api, ConvexBoundary, isConvexConfigured } from "../../lib/convex";
import { errorMessage, Honeypot, inputClass, labelClass } from "./formUtils";

const talkTypes = [
  "My Devin workflow",
  "What I'm building",
  "A workflow that changed us",
  "A tool for Devin",
];

type SubmitArgs = {
  interestType: string;
  name: string;
  email: string;
  company?: string;
  talkType: string;
  description: string;
  link?: string;
  website?: string;
  startedAt: number;
};

function SpeakerFormView({
  configured,
  onSubmit,
}: {
  configured: boolean;
  onSubmit: (args: SubmitArgs) => Promise<unknown>;
}) {
  const [interestType, setInterestType] = useState("speak");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [talkType, setTalkType] = useState(talkTypes[0]);
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [website, setWebsite] = useState("");
  const [startedAt] = useState(() => Date.now());
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState(false);
  const volunteering = interestType === "volunteer";

  async function handleSubmit(event: Parameters<SubmitEventHandler<HTMLFormElement>>[0]) {
    event.preventDefault();
    setError(undefined);
    if (!configured) {
      setError("The application form is not connected yet. Please check back soon.");
      return;
    }
    if (!name.trim() || !email.trim() || !description.trim()) {
      setError("Name, email, and a short description are required.");
      return;
    }
    setPending(true);
    try {
      await onSubmit({
        interestType,
        name,
        email,
        company: company || undefined,
        talkType: volunteering ? "Volunteer / community help" : talkType,
        description,
        link: link || undefined,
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
        <p className="eyebrow">APPLICATION RECEIVED</p>
        <h2 className="mt-3 text-2xl font-medium tracking-[-0.4px]">Thanks, {name.split(" ")[0] || "friend"}.</h2>
        <p className="mt-3 text-sm leading-6 text-[var(--color-muted)]">
          An ambassador reads every application and replies personally. We'll be in touch at <span className="font-medium text-[var(--color-ink)]">{email}</span>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <h2 className="text-2xl font-medium tracking-[-0.4px]">{volunteering ? "Volunteer with us" : "Apply to speak"}</h2>
      <div className="mt-5">
        <span className={labelClass}>I want to</span>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="I want to">
          {[
            ["speak", "Speak"],
            ["volunteer", "Volunteer"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setInterestType(value)}
              className={`border px-3 py-2 text-sm transition ${interestType === value ? "border-black bg-black text-white" : "border-[var(--color-line)] bg-white text-[var(--color-muted)] hover:border-black"}`}
              aria-pressed={interestType === value}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="speaker-name">Your name</label>
          <input id="speaker-name" className={inputClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" autoComplete="name" required />
        </div>
        <div>
          <label className={labelClass} htmlFor="speaker-company">Company or project</label>
          <input id="speaker-company" className={inputClass} value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Where you build" autoComplete="organization" />
        </div>
      </div>
      <div className="mt-4">
        <label className={labelClass} htmlFor="speaker-email">Email</label>
        <input id="speaker-email" className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required />
      </div>
      {!volunteering && (
        <div className="mt-4">
          <span className={labelClass}>What's the talk about?</span>
          <div className="flex flex-wrap gap-2">
            {talkTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTalkType(type)}
                className={`rounded-full border px-3 py-2 text-xs transition ${talkType === type ? "border-black bg-black text-white" : "border-[var(--color-line)] bg-white text-[var(--color-muted)] hover:border-black"}`}
                aria-pressed={talkType === type}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="mt-4">
        <label className={labelClass} htmlFor="speaker-description">{volunteering ? "How would you like to help?" : "What will you show?"}</label>
        <textarea
          id="speaker-description"
          className={`${inputClass} min-h-28 resize-y`}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder={volunteering ? "Hosting, check-in, photography, speaker outreach, partnerships, or something else." : "A few sentences is plenty. Real repos, real PRs and rough edges are welcome."}
          required
        />
      </div>
      <div className="mt-4">
        <label className={labelClass} htmlFor="speaker-link">Link <span className="text-[var(--color-muted)]">(optional)</span></label>
        <input id="speaker-link" className={inputClass} type="url" value={link} onChange={(event) => setLink(event.target.value)} placeholder="Record a loom and share what you" />
      </div>
      <Honeypot value={website} onChange={setWebsite} />
      {error && <p className="mt-4 border border-[var(--color-red)] bg-white px-3 py-2 text-sm text-[var(--color-red)]" role="alert">{error}</p>}
      <button type="submit" disabled={pending} className="button-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Sending…" : volunteering ? "Send volunteer note" : "Send application"}
      </button>
      <p className="mt-3 text-center text-xs leading-5 text-[var(--color-muted)]">An ambassador reads every application and replies personally.</p>
    </form>
  );
}

function ConnectedSpeakerForm() {
  const submitSpeakerApplication = useMutation(api.forms.submitSpeakerApplication);
  return <SpeakerFormView configured={true} onSubmit={(args) => submitSpeakerApplication(args)} />;
}

export default function SpeakerForm() {
  if (!isConvexConfigured) {
    return <SpeakerFormView configured={false} onSubmit={async () => undefined} />;
  }
  return (
    <ConvexBoundary>
      <ConnectedSpeakerForm />
    </ConvexBoundary>
  );
}
