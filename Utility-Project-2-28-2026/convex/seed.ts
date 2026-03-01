import { mutation } from "./_generated/server";

export const seedStyles = mutation({
  args: {},
  handler: async (ctx) => {
    const existingStyles = await ctx.db.query("styles").collect();
    if (existingStyles.length > 0) return;

    const styles = [
      { name: "Knotless Braids", price: 180, duration: "4-6 hours", order: 1 },
      { name: "Box Braids", price: 150, duration: "3-5 hours", order: 2 },
      { name: "Stitch Braids", price: 120, duration: "2-3 hours", order: 3 },
      { name: "Quick Weave", price: 85, duration: "1-2 hours", order: 4 },
    ];

    for (const style of styles) {
      await ctx.db.insert("styles", { ...style, isActive: true });
    }
  },
});
