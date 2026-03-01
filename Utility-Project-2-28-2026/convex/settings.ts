import { v } from "convex/values";
import { query, mutation, QueryCtx, MutationCtx } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { Id } from "./_generated/dataModel";

// Check if user is admin
async function requireAdmin(ctx: QueryCtx | MutationCtx): Promise<Id<"users">> {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");

  const admin = await ctx.db
    .query("admins")
    .withIndex("by_user_id", (q) => q.eq("userId", userId))
    .first();

  if (!admin) throw new Error("Not authorized");
  return userId;
}

// Public: Get public settings (deposit amount, time slots)
export const getPublic = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db.query("settings").first();
    if (!settings) {
      return {
        depositAmount: 15,
        timeSlots: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"],
      };
    }
    return {
      depositAmount: settings.depositAmount,
      timeSlots: settings.timeSlots,
    };
  },
});

// Admin: Get all settings
export const get = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const settings = await ctx.db.query("settings").first();
    if (!settings) {
      return {
        depositAmount: 15,
        workingHours: { start: "9:00 AM", end: "5:00 PM" },
        timeSlots: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"],
        workingDays: [1, 2, 3, 4, 5, 6], // Mon-Sat
        ownerPhone: "",
        ownerEmail: "",
      };
    }
    return settings;
  },
});

// Admin: Update settings
export const update = mutation({
  args: {
    depositAmount: v.optional(v.number()),
    workingHours: v.optional(
      v.object({
        start: v.string(),
        end: v.string(),
      })
    ),
    timeSlots: v.optional(v.array(v.string())),
    workingDays: v.optional(v.array(v.number())),
    ownerPhone: v.optional(v.string()),
    ownerEmail: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.query("settings").first();

    // Build updates object with only defined values
    const updates: Partial<{
      depositAmount: number;
      workingHours: { start: string; end: string };
      timeSlots: string[];
      workingDays: number[];
      ownerPhone: string;
      ownerEmail: string;
    }> = {};

    if (args.depositAmount !== undefined) updates.depositAmount = args.depositAmount;
    if (args.workingHours !== undefined) updates.workingHours = args.workingHours;
    if (args.timeSlots !== undefined) updates.timeSlots = args.timeSlots;
    if (args.workingDays !== undefined) updates.workingDays = args.workingDays;
    if (args.ownerPhone !== undefined) updates.ownerPhone = args.ownerPhone;
    if (args.ownerEmail !== undefined) updates.ownerEmail = args.ownerEmail;

    if (existing) {
      await ctx.db.patch(existing._id, updates);
    } else {
      await ctx.db.insert("settings", {
        depositAmount: args.depositAmount ?? 15,
        workingHours: args.workingHours ?? { start: "9:00 AM", end: "5:00 PM" },
        timeSlots: args.timeSlots ?? ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"],
        workingDays: args.workingDays ?? [1, 2, 3, 4, 5, 6],
        ownerPhone: args.ownerPhone,
        ownerEmail: args.ownerEmail,
      });
    }
  },
});

// Initialize default settings
export const initialize = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("settings").first();
    if (!existing) {
      await ctx.db.insert("settings", {
        depositAmount: 15,
        workingHours: { start: "9:00 AM", end: "5:00 PM" },
        timeSlots: ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM"],
        workingDays: [1, 2, 3, 4, 5, 6],
      });
    }
  },
});
