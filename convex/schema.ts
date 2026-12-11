import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  rsvps: defineTable({
    eventSlug: v.string(),
    eventTitle: v.string(),
    eventDate: v.string(),
    name: v.string(),
    email: v.string(),
    note: v.optional(v.string()),
    status: v.string(),
    createdAt: v.number(),
  }).index("by_created_at", ["createdAt"]),

  speakerApplications: defineTable({
    interestType: v.string(),
    name: v.string(),
    email: v.string(),
    company: v.optional(v.string()),
    talkType: v.string(),
    description: v.string(),
    link: v.optional(v.string()),
    status: v.string(),
    createdAt: v.number(),
  }).index("by_created_at", ["createdAt"]),


  communityJoins: defineTable({
    name: v.string(),
    email: v.string(),
    interest: v.optional(v.string()),
    note: v.optional(v.string()),
    status: v.string(),
    createdAt: v.number(),
  }).index("by_created_at", ["createdAt"]),

  contactMessages: defineTable({
    topic: v.string(),
    name: v.string(),
    email: v.string(),
    organization: v.optional(v.string()),
    message: v.string(),
    status: v.string(),
    createdAt: v.number(),
  }).index("by_created_at", ["createdAt"]),
});
