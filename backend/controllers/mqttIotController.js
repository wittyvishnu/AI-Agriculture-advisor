const axios = require("axios");
const bcrypt = require("bcryptjs");

const Crop = require("../models/Crop");
const Prediction = require("../models/Prediction");
const ApiKey = require("../models/ApiKey");
const mqttClient = require("../config/mqtt");

const startIotController = () => {

  // ✅ Subscribe to all devices
  mqttClient.subscribe("+/iot/data", { qos: 1 }, (err) => {
    if (err) {
      console.error("MQTT Subscribe Error:", err);
    } else {
      console.log("✅ Subscribed to +/iot/data");
    }
  });

  mqttClient.on("message", async (topic, message) => {
    try {
      console.log("📩", topic, message.toString());

      // 🔑 1️⃣ Extract API key from topic
      const incomingKey = topic.split("/")[0];
      console.log("🔍 Extracted API key prefix:", incomingKey);
      let userId= null;
      // 🔍 2️⃣ Find matching API key (OPTIMIZED)
      const apiKeys = await ApiKey.find({ isActive: true });
      
          for (let apiKeyDoc of apiKeys) {
            const isMatch = await bcrypt.compare(incomingKey, apiKeyDoc.apiKey);
      
            if (isMatch) {
              userId = apiKeyDoc.userId; // attach user
              break;
            }
          }
          if (!userId) {
            console.log("❌ No matching API key found for prefix:", incomingKey);
            return;
          }
      

      // 📦 3️⃣ Parse data
      const data = JSON.parse(message.toString());
      const { cropId, SoilMoisture, temperature, Humidity } = data;

      // 🌱 4️⃣ Get crop for this user
      const crop = await Crop.findOne({ userId, _id: cropId });

      if (!crop) {
        console.log("❌ Crop not found for user:", userId);
        return;
      }

      // 📅 5️⃣ Calculate crop days
      const today = new Date();
      const diffTime = today - crop.datePlanted;
      const cropDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      // 🤖 6️⃣ Call ML API
      let mlIrrigation = false;
      let probability = 0;

      try {
        const mlResponse = await axios.post(
          `${process.env.ML_BASE_URL}/predict`,
          {
            CropType: crop.cropType,
            CropDays: cropDays,
            SoilMoisture,
            temperature,
            Humidity
          },
          { timeout: 5000 }
        );

        mlIrrigation = Boolean(mlResponse.data.Irrigation);
        probability = mlResponse.data.Probability;

      } catch (err) {
        console.error("⚠️ ML API failed:", err.message);
      }

      // ⚙️ 7️⃣ Manual vs Auto
      let finalIrrigation;
      if (crop.type === "Manual") {
        finalIrrigation = crop.manualChoice;
      } else {
        finalIrrigation = mlIrrigation;
      }

      // 💾 8️⃣ Save prediction
      await Prediction.create({
        userId,
        cropId: crop._id,
        soilMoisture: SoilMoisture,
        temperature,
        humidity: Humidity,
        irrigation: mlIrrigation,
        probability
      });

      // 📡 9️⃣ Send response to device
      mqttClient.publish(
        `${cropId}/motor/control`,
        JSON.stringify({ irrigation: finalIrrigation }),
        { qos: 1 },
        (err) => {
          if (err) {
            console.error("❌ MQTT Publish Error:", err);
          }
        }
      );

      console.log(`✅ Done for user ${userId}`);

    } catch (err) {
      console.error("❌ MQTT Processing Error:", err.message);
    }
  });
};

module.exports = startIotController;