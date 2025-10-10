// src/index.js
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();

const API_URL = process.env.API_URL || "http://localhost:3000/api/v1/locations";
const API_KEY = process.env.API_KEY || "my-super-secret-api-key";

// get __dirname equivalent in ES modules
const __dirname = path.resolve();

// Load bus and route data
const buses = JSON.parse(fs.readFileSync(path.join(__dirname, "data/buses.json")));
const routes = JSON.parse(fs.readFileSync(path.join(__dirname, "data/routes.json")));

// Helper: simulate GPS position slightly moving along route
function interpolateCoords(start, end, fraction) {
  return [
    start[0] + (end[0] - start[0]) * fraction,
    start[1] + (end[1] - start[1]) * fraction,
  ];
}

// Simulate sending telemetry for all buses
async function sendTelemetry() {
  for (const bus of buses) {
    // Find this bus's route
    const route = routes.find((r) => r.routeId === bus.routeId);
    if (!route) continue;

    const stops = route.stops;
    const nextIndex = Math.floor(Math.random() * (stops.length - 1));
    const start = stops[nextIndex].coordinates;
    const end = stops[nextIndex + 1].coordinates;
    const fraction = Math.random();

    const coords = interpolateCoords(start, end, fraction);

    const payload = {
      busId: bus.busId,
      registration: bus.registration,
      operator: bus.operator,
      routeId: route.routeId,
      timestamp: new Date().toISOString(),
      coordinates: coords,
      speed: (40 + Math.random() * 30).toFixed(1),
      heading: Math.floor(Math.random() * 360),
      battery: Math.floor(60 + Math.random() * 40),
      temperature: (25 + Math.random() * 10).toFixed(1),
      status: "moving",
    };

    try {
      const res = await axios.post(API_URL, payload, {
        headers: { "x-api-key": API_KEY, "Content-Type": "application/json" },
      });
      console.log(`✅ Sent data for ${bus.busId} → ${res.status}`);
    } catch (err) {
      console.error(`❌ Failed for ${bus.busId}:`, err.message);
    }
  }
}

// Run every 1 minute
sendTelemetry();
setInterval(sendTelemetry, 60 * 1000);
