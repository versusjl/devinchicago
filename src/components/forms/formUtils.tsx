export function errorMessage(error: unknown) {
  if (error instanceof Error) {
    const cleaned = error.message.replace(/^\[CONVEX [^\]]+\]\s*/, "").replace(/^Uncaught ConvexError:\s*/, "");
    return cleaned || "Something went wrong. Please try again.";
  }
  return "Something went wrong. Please try again.";
}

export const inputClass = "field-input";
export const labelClass = "field-label";

export function Honeypot({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
      <label>
        Website
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </label>
    </div>
  );
}
