// models/Prediction.js
const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    cropId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Crop",
      required: true
    },

    soilMoisture: {
      type: Number,
      required: true
    },

    temperature: {
      type: Number,
      required: true
    },

    humidity: {
      type: Number,
      required: true
    },

    irrigation: {
      type: Boolean,
      required: true
    },

    probability: {
      type: Number,
      required: true
    }
  },
  { timestamps: true }
);

// Indexes for performance
predictionSchema.index({ userId: 1 });
predictionSchema.index({ cropId: 1 });
predictionSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Prediction", predictionSchema);
