import mongoose from "mongoose";

const batchSchema = new mongoose.Schema(
  {
    medicineName: {
      type: String,
      required: [true, "Medicine name is required"],
      trim: true,
    },
    batchNumber: {
      type: String,
      required: [true, "Batch number is required"],
      trim: true,
      uppercase: true,
    },
    distributor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Distributor",
      required: [true, "Distributor is required"],
    },
    expiryDate: {
      type: Date,
      required: [true, "Expiry date is required"],
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"],
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be a whole number",
      },
    },
    unitCost: {
      type: Number,
      required: [true, "Unit cost is required"],
      min: [0, "Unit cost cannot be negative"],
    },
    // How many units have been sent back so far (partial returns are allowed)
    returnedQuantity: {
      type: Number,
      default: 0,
      min: [0, "Returned quantity cannot be negative"],
    },
    // "Expired" or "Return now" are not stored: they change as days pass
    status: {
      type: String,
      enum: ["active", "returned"],
      default: "active",
    },
    returnedAt: Date,
  },
  { timestamps: true }
);

batchSchema.index(
  { distributor: 1, medicineName: 1, batchNumber: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

export default mongoose.model("Batch", batchSchema);