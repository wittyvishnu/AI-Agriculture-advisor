// config/mqtt.js
require("dotenv").config();
const mqtt = require("mqtt");

const brokerUrl = `mqtts://${process.env.MQTT_BROKER_URL}:${process.env.MQTT_BROKER_PORT}`;

const options = {
  username: process.env.MQTT_USERNAME,
  password: process.env.MQTT_PASSWORD,
  clientId: "server_" + Math.random().toString(16).slice(3),
  clean: true,
  reconnectPeriod: 3000,
  connectTimeout: 30 * 1000,
};

const client = mqtt.connect(brokerUrl, options);

client.on("connect", () => {
  console.log("✅ MQTT Connected");
});

client.on("error", (err) => {
  console.error("❌ MQTT Error:", err.message);
});

module.exports = client;