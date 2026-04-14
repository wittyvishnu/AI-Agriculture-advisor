const Crop = require("../models/Crop");
const mqttClient = require("../config/mqtt");
const Prediction = require("../models/Prediction");

// Add crop
exports.addCrop = async (req, res) => {
  try {
    const crop = await Crop.create({
      userId: req.user.userId,
      ...req.body
    });

    res.status(201).json(crop);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Delete crop
exports.deleteCrop = async (req, res) => {
  try {
    await Crop.deleteOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    res.json({ message: "Crop deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Switch Manual ↔ Automatic
exports.toggleType = async (req, res) => {
  try {
    const crop = await Crop.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    crop.type = crop.type === "Manual" ? "Automatic" : "Manual";
    await crop.save();

    res.json(crop);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Change Manual Choice
exports.updateManualChoice = async (req, res) => {
  try {
    const crop = await Crop.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    crop.manualChoice = req.body.manualChoice;
    await crop.save();

    res.json(crop);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllCrops = async (req, res) => {
  try {
    const crops = await Crop.find({ userId: req.user.userId })
      .sort({ createdAt: -1 });

    res.json(crops);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getCropById = async (req, res) => {
  try {
    const crop = await Crop.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });
    if (!crop) {
      return res.status(404).json({ message: "Crop not found" });
    }
    res.json(crop);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllCropKeys = async (req, res) => {
  try {
    const crops = await Crop.find({ userId: req.user.userId })
      .select('cropType datePlanted cropDays ')
      .sort({ createdAt: -1 });

    res.json(crops);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.turnOnMotor = async (req, res) => {
  try {
    const crop = await Crop.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!crop) {
      return res.status(404).json({ message: "Crop not found" });
    }

    // Set manual mode
    crop.type = "Manual";
    crop.manualChoice = true;

    await crop.save();

    // MQTT Publish
    const topic = `${crop._id}/motor/control`;
const message = JSON.stringify({ irrigation: true });

console.log("📤 Publishing MQTT...");
console.log("👉 Topic:", topic);
console.log("👉 Message:", message);

mqttClient.publish(
  topic,
  message,
  { qos: 1, retain: true }, // retain added for reliability
  (err) => {
    if (err) {
      console.error("❌ MQTT Publish Error:", err);
    } else {
      console.log("✅ MQTT Publish Success");
    }
  }
);

    res.json({
      message: "Motor turned ON",
      crop
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.turnOffMotor = async (req, res) => {
  try {
    const crop = await Crop.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!crop) {
      return res.status(404).json({ message: "Crop not found" });
    }

    crop.type = "Manual";
    crop.manualChoice = false;

    await crop.save();

    const topic = `${crop._id}/motor/control`;

    mqttClient.publish(
      topic,
      JSON.stringify({ irrigation: false }),
      { qos: 1 }
    );

    res.json({
      message: "Motor turned OFF",
      crop
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.switchToManual = async (req, res) => {
  try {
    const crop = await Crop.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!crop) {
      return res.status(404).json({ message: "Crop not found" });
    }

    crop.type = "Manual";
    await crop.save();

    const irrigationStatus = crop.manualChoice;

    const topic = `${crop._id}/motor/control`;

    mqttClient.publish(
      topic,
      JSON.stringify({ irrigation: irrigationStatus }),
      { qos: 1 }
    );

    res.json({
      message: "Switched to Manual",
      irrigation: irrigationStatus
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.switchToAutomatic = async (req, res) => {
  try {
    const crop = await Crop.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!crop) {
      return res.status(404).json({ message: "Crop not found" });
    }

    crop.type = "Automatic";
    await crop.save();

    // Get latest prediction
    const latestPrediction = await Prediction.findOne({
      cropId: crop._id
    }).sort({ createdAt: -1 });

    let irrigationStatus = false;

    if (latestPrediction) {
      irrigationStatus = latestPrediction.irrigation;
    }

    const topic = `${crop._id}/motor/control`;

    mqttClient.publish(
      topic,
      JSON.stringify({ irrigation: irrigationStatus }),
      { qos: 1 }
    );

    res.json({
      message: "Switched to Automatic",
      irrigation: irrigationStatus
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getMotorStatus = async (req, res) => {
  try {
    const crop = await Crop.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!crop) {
      return res.status(404).json({ message: "Crop not found" });
    }

    let irrigationStatus = false;

    if (crop.type === "Manual") {
      irrigationStatus = crop.manualChoice;
    } else {
      const latestPrediction = await Prediction.findOne({
        cropId: crop._id
      }).sort({ createdAt: -1 });

      if (latestPrediction) {
        irrigationStatus = latestPrediction.irrigation;
      }
    }

    res.json({
      status: irrigationStatus,
      message: `The status of motor is ${
        irrigationStatus ? "ON" : "OFF"
      }`
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.manualOn = async (req, res) => {
  try {
    const crop = await Crop.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!crop) {
      return res.status(404).json({ message: "Crop not found" });
    }

    crop.manualChoice = true;
    await crop.save();

    // Publish only if Manual mode
    if (crop.type === "Manual") {
      const topic = `${crop._id}/motor/control`;

      mqttClient.publish(
        topic,
        JSON.stringify({ irrigation: true }),
        { qos: 1 }
      );
      console.log("Publishing to:", topic);
    }

    res.json({
      status: true,
      message: "The manualChoice is updated to ON"
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.manualOff = async (req, res) => {
  try {
    const crop = await Crop.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!crop) {
      return res.status(404).json({ message: "Crop not found" });
    }

    crop.manualChoice = false;
    await crop.save();

    if (crop.type === "Manual") {
      const topic = `${crop._id}/motor/control`;

      mqttClient.publish(
        topic,
        JSON.stringify({ irrigation: false }),
        { qos: 1 }
      );
    }

    res.json({
      status: false,
      message: "The manualChoice is updated to OFF"
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getTemperature = async (req, res) => {
  try {
    const latest = await Prediction.findOne({
      cropId: req.params.id
    }).sort({ createdAt: -1 });

    if (!latest) {
      return res.json({
        message: "No prediction data available"
      });
    }

    res.json({
      status: latest.temperature,
      message: `The temperature is ${latest.temperature} °C`
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getMoisture = async (req, res) => {
  try {
    const latest = await Prediction.findOne({
      cropId: req.params.id
    }).sort({ createdAt: -1 });

    if (!latest) {
      return res.json({
        message: "No prediction data available"
      });
    }

    res.json({
      status: latest.soilMoisture,
      message: `The soil moisture is ${latest.soilMoisture}`
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getHumidity = async (req, res) => {
  try {
    const latest = await Prediction.findOne({
      cropId: req.params.id
    }).sort({ createdAt: -1 });

    if (!latest) {
      return res.json({
        message: "No prediction data available"
      });
    }

    res.json({
      status: latest.humidity,
      message: `The humidity is ${latest.humidity}%`
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getSensorData = async (req, res) => {
  try {
    const latest = await Prediction.findOne({
      cropId: req.params.id,
      userId: req.user.userId
    }).sort({ createdAt: -1 }); 
    
    if (!latest) {
      return res.json({
        message: "No sensor data available"
      });
    }

    res.json({
      temperature: latest.temperature,
      humidity: latest.humidity,
      soilMoisture: latest.soilMoisture,
      AIRecommendation: latest.irrigation,
      message: "Sensor data retrieved successfully"
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};