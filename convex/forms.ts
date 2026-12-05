import { mutationGeneric as mutation } from "convex/server";
import { ConvexError, v } from "convex/values";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function requiredText(value: string, field: string, maxLength: number) {
  const trimmed = value.trim();
  if (!trimmed) throw new ConvexError(`${field} is required.`);
  if (trimmed.length > maxLength) throw new ConvexError(`${field} is too long.`);
  return trimmed;
}

function optionalText(value: string | undefined, field: string, maxLength: number) {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > maxLength) throw new ConvexError(`${field} is too long.`);
  return trimmed;
}

function validEmail(value: string) {
  const email = requiredText(value, "Email", 320).toLowerCase();
  if (!emailPattern.test(email)) throw new ConvexError("Enter a valid email address.");
  return email;
}

function validateHoneypot(website: string | undefined, startedAt: number) {
  if (website?.trim()) throw new ConvexError("Unable to submit the form.");
  if (!Number.isFinite(startedAt) || startedAt <= 0) {
    throw new ConvexError("The form session is invalid. Reload the page and try again.");
  }
}

const sharedFormArgs = {
  website: v.optional(v.string()),
  startedAt: v.number(),
};

export const submitRsvp = mutation({
  args: {
    eventSlug: v.string(),
    eventTitle: v.string(),
    eventDate: v.string(),
    name: v.string(),
    email: v.string(),
    note: v.optional(v.string()),
    ...sharedFormArgs,
  },
  handler: async (ctx, args) => {
    validateHoneypot(args.website, args.startedAt);
    const rsvp = {
      eventSlug: requiredText(args.eventSlug, "Event", 120),
      eventTitle: requiredText(args.eventTitle, "Event title", 160),
      eventDate: requiredText(args.eventDate, "Event date", 40),
      name: requiredText(args.name, "Name", 120),
      email: validEmail(args.email),
      note: optionalText(args.note, "Note", 1000),
      status: "new",
      createdAt: Date.now(),
    };
    await ctx.db.insert("rsvps", rsvp);
    return { ok: true };
  },
});

export const submitSpeakerApplication = mutation({
  args: {
    interestType: v.string(),
    name: v.string(),
    email: v.string(),
    company: v.optional(v.string()),
    talkType: v.string(),
    description: v.string(),
    link: v.optional(v.string()),
    ...sharedFormArgs,
  },
  handler: async (ctx, args) => {
    validateHoneypot(args.website, args.startedAt);
    const interestType = requiredText(args.interestType, "Interest type", 40);
    if (!["speak", "volunteer"].includes(interestType)) {
      throw new ConvexError("Choose whether you want to speak or volunteer.");
    }
    const application = {
      interestType,
      name: requiredText(args.name, "Name", 120),
      email: validEmail(args.email),
      company: optionalText(args.company, "Company or project", 160),
      talkType: requiredText(args.talkType, "Talk type", 120),
      description: requiredText(args.description, "Description", 2000),
      link: optionalText(args.link, "Link", 500),
      status: "new",
      createdAt: Date.now(),
    };
    await ctx.db.insert("speakerApplications", application);
    return { ok: true };
  },
});

export const submitCommunityJoin = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    interest: v.optional(v.string()),
    note: v.optional(v.string()),
    ...sharedFormArgs,
  },
  handler: async (ctx, args) => {
    validateHoneypot(args.website, args.startedAt);
    const join = {
      name: requiredText(args.name, "Name", 120),
      email: validEmail(args.email),
      interest: optionalText(args.interest, "Interest", 120),
      note: optionalText(args.note, "Note", 1000),
      status: "new",
      createdAt: Date.now(),
    };
    await ctx.db.insert("communityJoins", join);
    return { ok: true };
  },
});

export const submitContactMessage = mutation({
  args: {
    topic: v.string(),
    name: v.string(),
    email: v.string(),
    organization: v.optional(v.string()),
    message: v.string(),
    ...sharedFormArgs,
  },
  handler: async (ctx, args) => {
    validateHoneypot(args.website, args.startedAt);
    const topic = requiredText(args.topic, "Topic", 80);
    if (!["general", "product", "community", "partnership", "calendar", "sponsor", "volunteer"].includes(topic)) {
      throw new ConvexError("Choose a valid topic.");
    }
    const message = {
      topic,
      name: requiredText(args.name, "Name", 120),
      email: validEmail(args.email),
      organization: optionalText(args.organization, "Organization", 160),
      message: requiredText(args.message, "Message", 2500),
      status: "new",
      createdAt: Date.now(),
    };
    await ctx.db.insert("contactMessages", message);
    return { ok: true };
  },
});
