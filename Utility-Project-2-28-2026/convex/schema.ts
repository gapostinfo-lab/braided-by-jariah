import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,

  // Bookings table
  bookings: defineTable({
    clientName: v.string(),
    phone: v.string(),
    styleId: v.id("styles"),
    date: v.string(), // YYYY-MM-DD format
    time: v.string(), // e.g., "9:00 AM"
    depositStatus: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("rejected")
    ),
    depositProofUrl: v.optional(v.string()),
    depositRejectionReason: v.optional(v.string()),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    createdAt: v.number(),
  })
    .index("by_date", ["date"])
    .index("by_status", ["status"])
    .index("by_deposit_status", ["depositStatus"]),

  // Styles table
  styles: defineTable({
    name: v.string(),
    price: v.number(),
    duration: v.string(), // e.g., "4-6 hours"
    imageUrl: v.optional(v.string()),
    isActive: v.boolean(),
    order: v.number(),
  }).index("by_active", ["isActive"]),

  // Settings table (single document)
  settings: defineTable({
    depositAmount: v.number(),
    workingHours: v.object({
      start: v.string(), // e.g., "9:00 AM"
      end: v.string(), // e.g., "5:00 PM"
    }),
    timeSlots: v.array(v.string()), // e.g., ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"]
    workingDays: v.array(v.number()), // 0=Sunday, 1=Monday, etc.
    ownerPhone: v.optional(v.string()),
    ownerEmail: v.optional(v.string()),
  }),

  // Admin users (separate from auth, for role checking)
  admins: defineTable({
    userId: v.id("users"),
    email: v.string(),
    createdAt: v.number(),
  }).index("by_user_id", ["userId"]),
});
