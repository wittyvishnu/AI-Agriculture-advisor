const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const apiKeySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    name: {
      type: String,
      required: true
    },

    apiKey: {
      type: String,
      required: true
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);


// 🔐 Hash API key before saving
apiKeySchema.pre("save", async function () {
  if (!this.isModified("apiKey")) return;

  const salt = await bcrypt.genSalt(10);
  this.apiKey = await bcrypt.hash(this.apiKey, salt);
});



// 🔑 Compare API key
apiKeySchema.methods.compareKey = async function (enteredKey) {
  return await bcrypt.compare(enteredKey, this.apiKey);
};


apiKeySchema.index({ userId: 1 });

module.exports = mongoose.model("ApiKey", apiKeySchema);
