const mongoose = require("mongoose");

const cropSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    cropType: {
      type: String,
      required: true
    },

    datePlanted: {
      type: Date,
      required: true
    },

    type: {
      type: String,
      enum: ["Manual", "Automatic"],
      required: true
    },

    manualChoice: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);


// 🔥 Virtual field to calculate cropDays automatically
cropSchema.virtual("cropDays").get(function () {
  const today = new Date();
  const diffTime = today - this.datePlanted;
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
});


// Include virtuals when converting to JSON
cropSchema.set("toJSON", { virtuals: true });
cropSchema.set("toObject", { virtuals: true });


module.exports = mongoose.model("Crop", cropSchema);
