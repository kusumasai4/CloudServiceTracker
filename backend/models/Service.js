
const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    // Cloud service name
    name: {
      type: String,
      required: [true, "Service name is required"],
      trim: true
    },

    // Service URL
    url: {
      type: String,
      required: [true, "Service URL is required"],
      trim: true
    },

    // Deployment environment
    environment: {
      type: String,
      enum: ["Development", "Testing", "Production"],
      default: "Development"
    },

    // Current service status
    status: {
      type: String,
      enum: ["Healthy", "Down", "Maintenance"],
      default: "Healthy"
    },

    // Service description
    description: {
      type: String,
      default: "",
      trim: true
    },

    // User who created this service
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Create and export MongoDB model
const Service = mongoose.model("Service", serviceSchema);

module.exports = Service;
