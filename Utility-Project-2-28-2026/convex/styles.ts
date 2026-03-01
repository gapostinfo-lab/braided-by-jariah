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

// Public: Get all active styles
export const listActive = query({
  args: {},
  handler: async (ctx) => {
    const styles = await ctx.db
      .query("styles")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();
    return styles.sort((a, b) => a.order - b.order);
  },
});

// Admin: Get all styles (including inactive)
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const styles = await ctx.db.query("styles").collect();
    return styles.sort((a, b) => a.order - b.order);
  },
});

// Admin: Create style
export const create = mutation({
  args: {
    name: v.string(),
    price: v.number(),
    duration: v.string(),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const existingStyles = await ctx.db.query("styles").collect();
    const maxOrder = existingStyles.reduce((max, s) => Math.max(max, s.order), 0);

    return await ctx.db.insert("styles", {
      ...args,
      isActive: true,
      order: maxOrder + 1,
    });
  },
});

// Admin: Update style
export const update = mutation({
  args: {
    styleId: v.id("styles"),
    name: v.optional(v.string()),
    price: v.optional(v.number()),
    duration: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { styleId, ...updates } = args;

    // Filter out undefined values
    const filteredUpdates: Partial<{
      name: string;
      price: number;
      duration: string;
      imageUrl: string;
      isActive: boolean;
    }> = {};

    if (updates.name !== undefined) filteredUpdates.name = updates.name;
    if (updates.price !== undefined) filteredUpdates.price = updates.price;
    if (updates.duration !== undefined) filteredUpdates.duration = updates.duration;
    if (updates.imageUrl !== undefined) filteredUpdates.imageUrl = updates.imageUrl;
    if (updates.isActive !== undefined) filteredUpdates.isActive = updates.isActive;

    await ctx.db.patch(styleId, filteredUpdates);
  },
});

// Admin: Delete style
export const remove = mutation({
  args: {
    styleId: v.id("styles"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.delete(args.styleId);
  },
});
