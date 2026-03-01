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

// Public: Create a booking
export const create = mutation({
  args: {
    clientName: v.string(),
    phone: v.string(),
    styleId: v.id("styles"),
    date: v.string(),
    time: v.string(),
    depositProofUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const bookingId = await ctx.db.insert("bookings", {
      ...args,
      depositStatus: "pending",
      status: "pending",
      createdAt: Date.now(),
    });
    return bookingId;
  },
});

// Admin: Get all bookings
export const list = query({
  args: {
    date: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    let bookings;
    if (args.date) {
      bookings = await ctx.db
        .query("bookings")
        .withIndex("by_date", (q) => q.eq("date", args.date!))
        .collect();
    } else {
      bookings = await ctx.db.query("bookings").collect();
    }

    // Fetch style info for each booking
    const bookingsWithStyles = await Promise.all(
      bookings.map(async (booking) => {
        const style = await ctx.db.get(booking.styleId);
        return { ...booking, style };
      })
    );

    return bookingsWithStyles.sort((a, b) => b.createdAt - a.createdAt);
  },
});

// Admin: Get dashboard stats
export const getStats = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const today = new Date().toISOString().split("T")[0];
    const allBookings = await ctx.db.query("bookings").collect();

    const todaysBookings = allBookings.filter((b) => b.date === today);
    const pendingDeposits = allBookings.filter(
      (b) => b.depositStatus === "pending"
    );
    const confirmedBookings = allBookings.filter(
      (b) => b.status === "confirmed"
    );

    return {
      todayCount: todaysBookings.length,
      pendingDepositsCount: pendingDeposits.length,
      confirmedCount: confirmedBookings.length,
      totalCount: allBookings.length,
    };
  },
});

// Admin: Update booking status
export const updateStatus = mutation({
  args: {
    bookingId: v.id("bookings"),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.bookingId, { status: args.status });
  },
});

// Admin: Update deposit status
export const updateDepositStatus = mutation({
  args: {
    bookingId: v.id("bookings"),
    depositStatus: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("rejected")
    ),
    rejectionReason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const update: {
      depositStatus: "pending" | "confirmed" | "rejected";
      depositRejectionReason?: string;
      status?: "pending" | "confirmed" | "completed" | "cancelled";
    } = { depositStatus: args.depositStatus };

    if (args.depositStatus === "rejected" && args.rejectionReason) {
      update.depositRejectionReason = args.rejectionReason;
    }
    if (args.depositStatus === "confirmed") {
      update.status = "confirmed";
    }

    await ctx.db.patch(args.bookingId, update);
  },
});

// Admin: Reschedule booking
export const reschedule = mutation({
  args: {
    bookingId: v.id("bookings"),
    date: v.string(),
    time: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.bookingId, {
      date: args.date,
      time: args.time,
    });
  },
});

// Admin: Delete booking
export const remove = mutation({
  args: {
    bookingId: v.id("bookings"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.delete(args.bookingId);
  },
});
