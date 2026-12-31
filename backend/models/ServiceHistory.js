const mongoose = require("mongoose");

const serviceHistorySchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true
    },
    oldStatus: {
      type: String,
      enum: ["Healthy", "Down", "Maintenance"],
      required: true
    },
    newStatus: {
      type: String,
      enum: ["Healthy", "Down", "Maintenance"],
      required: true
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("ServiceHistory", serviceHistorySchema);