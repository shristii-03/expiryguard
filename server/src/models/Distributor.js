import mongoose from "mongoose";

const distributorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Distributor name is required"],
      trim: true,
    },
    // Returns must be made at least this many days before expiry
    returnWindowDays: {
      type: Number,
      required: [true, "Return window is required"],
      min: [0, "Return window cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Return window must be a whole number",
      },
    },
  },
  { timestamps: true }
);

// Case-insensitive: "Apex" and "apex" count as the same distributor
distributorSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

export default mongoose.model("Distributor", distributorSchema);