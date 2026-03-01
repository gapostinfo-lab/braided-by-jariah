import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// Hardcoded admin credentials
const ADMIN_EMAIL = "jariahneemar21@gmail.com";

// Check if current user is admin
export const isAdmin = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return false;
    
    // Check if user exists in admins table
    const admin = await ctx.db
      .query("admins")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .first();
    
    return !!admin;
  },
});

// Setup admin after successful auth (called after signIn)
export const setupAdmin = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    
    // Only allow the specific admin email
    if (args.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      throw new Error("Not authorized");
    }
    
    // Check if already an admin
    const existingAdmin = await ctx.db
      .query("admins")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .first();
    
    if (existingAdmin) return true;
    
    // Add to admins table
    await ctx.db.insert("admins", {
      userId,
      email: args.email.toLowerCase(),
      createdAt: Date.now(),
    });
    
    return true;
  },
});

// Keep for backwards compatibility but restrict to admin email
export const setupFirstAdmin = mutation({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    
    // Only allow the specific admin email
    if (args.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      throw new Error("Not authorized - only the owner can be admin");
    }
    
    // Check if already exists
    const existingAdmin = await ctx.db
      .query("admins")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .first();
    
    if (existingAdmin) return true;
    
    await ctx.db.insert("admins", {
      userId,
      email: args.email.toLowerCase(),
      createdAt: Date.now(),
    });
    
    return true;
  },
});
