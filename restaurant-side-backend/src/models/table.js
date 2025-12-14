const mongoose = require("mongoose");
const { Schema } = mongoose;

const CustomerSchema = new Schema(
  {
    username: { type: String, required: true },
    tableNumber: { type: Number, required: true },

    customerName: { type: String, required: true },
    phoneNumber: String,
    description: String,

    items: [
      {
        itemId: String,
        name: String,
        qty: Number,
        price: Number,
        imageUrl: String,
      },
    ],

    status: {
      type: String,
      default: "pending",
    },

    createdAt: {
      type: Date,
      default: Date.now,
      expires: 60 * 60 * 24, // 24 hours TTL
    },
  },
  { versionKey: false }
);

// Index for restaurant + table
CustomerSchema.index({ username: 1, tableNumber: 1 });

/**
 * ✅ Prevent OverwriteModelError (MANDATORY)
 */
module.exports =
  mongoose.models.Customer ||
  mongoose.model("Customer", CustomerSchema);
