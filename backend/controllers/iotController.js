const axios = require("axios");
const Crop = require("../models/Crop");
const Prediction = require("../models/Prediction");
const mqttClient = require("../config/mqtt");
exports.iotPredict = async (req, res) => {
  try {
    const { cropId, SoilMoisture, temperature, Humidity } = req.body;

    // 1️⃣ Get crop
    const crop = await Crop.findOne({
      _id: cropId,
      userId: req.userId
    });

    if (!crop) {
      return res.status(404).json({ message: "Crop not found" });
    }

    // 2️⃣ Calculate cropDays
    const today = new Date();
    const diffTime = today - crop.datePlanted;
    const cropDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    // 3️⃣ Call external ML API
    const mlResponse = await axios.post(
      `${process.env.ML_BASE_URL}/predict`,
      {
        CropType: crop.cropType,
        CropDays: cropDays,
        SoilMoisture,
        temperature,
        Humidity
      },
      {
    timeout: 5000 // 5 seconds
        }
    );

    const mlIrrigation = Boolean(mlResponse.data.Irrigation);
    const probability = mlResponse.data.Probability;

    let finalIrrigation;

    // 4️⃣ Manual vs Automatic
    if (crop.type === "Manual") {
      finalIrrigation = crop.manualChoice;
    } else {
      finalIrrigation = mlIrrigation;
    }

    // 5️⃣ Save prediction
    await Prediction.create({
      userId: req.userId,
      cropId: crop._id,
      soilMoisture: SoilMoisture,
      temperature,
      humidity: Humidity,
      irrigation: mlIrrigation,
      probability
    });
    mqttClient.publish(`${crop._id}/motor/control`, JSON.stringify({ irrigation: finalIrrigation }),{ qos: 1 },
      (err) => {
        if (err) {
          console.error("MQTT Publish Error:", err);
        }
      });
    // 6️⃣ Return response
    return res.json({
      irrigation: finalIrrigation
    });


  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
