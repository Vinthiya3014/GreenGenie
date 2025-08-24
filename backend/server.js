const express = require("express");
const cors = require("cors");
const fs = require("fs");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DB_FILE = "./db.json";

// Load DB
function loadDB() {
  return JSON.parse(fs.readFileSync(DB_FILE));
}

// Save DB
function saveDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// ✅ Serve frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// ---------------- API ROUTES ----------------

// Users
app.get("/api/users", (req, res) => {
  const db = loadDB();
  res.json(db.users);
});

app.post("/api/users", (req, res) => {
  const db = loadDB();
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "Name required" });

  let user = db.users.find(u => u.name.toLowerCase() === name.toLowerCase());
  if (!user) {
    user = { id: Date.now(), name, points: 0, challenges: [], logs: [] };
    db.users.push(user);
    saveDB(db);
  }
  res.json(user);
});

// Update points
// Example: Calculator API
app.post("/api/calc", (req, res) => {
  try {
    const { units, costPerUnit, name } = req.body;  
    if (units == null || costPerUnit == null || !name) {
      return res.status(400).json({ error: "units, costPerUnit and name required" });
    }

    const db = loadDB();

    // Example formula
    const moneySaved = units * costPerUnit;
    const pointsEarned = Math.round(units * 2); // 2 points per unit saved

    // find or create user
    let user = db.users.find(u => u.name.toLowerCase() === name.toLowerCase());
    if (!user) {
      user = { id: Date.now(), name, points: 0 };
      db.users.push(user);
    }

    // update points
    user.points += pointsEarned;
    saveDB(db);

    res.json({
      message: `You saved ₹${moneySaved} and earned ${pointsEarned} GreenGenie points!`,
      moneySaved,
      pointsEarned,
      user
    });
  } catch (err) {
    console.error("CALC ERROR:", err);
    res.status(500).json({ error: "Failed to calculate" });
  }
});

// Challenges
app.get("/api/challenges", (req, res) => {
  const db = loadDB();
  res.json(db.challenges || []);
});

app.post("/api/join-challenge", (req, res) => {
  const { name, challengeId } = req.body;
  if (!name || !challengeId) return res.status(400).json({ error: "name and challengeId required" });

  const db = loadDB();

  // find or create user
  let user = db.users.find(u => u.name.toLowerCase() === name.toLowerCase());
  if (!user) {
    user = { id: db.users.length + 1, name, points: 0, challenges: [], logs: [] };
    db.users.push(user);
  }

  // find challenge
  const challenge = db.challenges.find(c => c.id === Number(challengeId));
  if (!challenge) return res.status(404).json({ error: "Challenge not found" });

  // update user progress
  user.points += challenge.points;
  user.challenges = user.challenges || [];
  if (!user.challenges.includes(challengeId)) {
    user.challenges.push(challengeId);
  }

  saveDB(db);

  res.json({
    message: `✅ ${user.name} completed '${challenge.title}' and earned ${challenge.points} points!`,
    user
  });
});

// Progress
app.get("/api/progress", (req, res) => {
  const { name } = req.query;
  if (!name) return res.status(400).json({ error: "Name required" });

  const db = loadDB();
  const user = db.users.find(u => u.name.toLowerCase() === name.toLowerCase());

  if (!user) return res.status(404).json({ error: "User not found" });

  res.json({
    name: user.name,
    points: user.points,
    challenges: user.challenges || []
  });
});

// Leaderboard
app.get("/api/leaderboard", (req, res) => {
  const db = loadDB();
  const sorted = [...db.users].sort((a, b) => b.points - a.points);
  res.json(sorted);
});

// ✅ Log daily footprint
app.post("/api/footprint", (req, res) => {
  try {
    const { name, device, kwh, co2 } = req.body;
    if (!name || !kwh) {
      return res.status(400).json({ error: "name and kwh required" });
    }

    const db = loadDB();

    // find or create user
    let user = db.users.find(u => u.name.toLowerCase() === name.toLowerCase());
    if (!user) {
      user = { id: db.users.length + 1, name, points: 0, streak: 0, logs: [] };
      db.users.push(user);
    }
    if (!user.logs) user.logs = [];

    // calculate points
    const bonus = Math.round(kwh);
    user.points += bonus;

    // save log with date
    const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
    user.logs.push({
      date: today,
      device,
      kwh,
      co2,
      points: bonus
    });

    saveDB(db);

    res.json({
      message: `✅ ${user.name} logged ${kwh} kWh and earned ${bonus} pts`,
      user
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to save footprint" });
  }
});

// ✅ Tracker API (aggregated daily data)
app.get("/api/tracker/:name", (req, res) => {
  const { name } = req.params;
  const db = loadDB();

  const user = db.users.find(u => u.name.toLowerCase() === name.toLowerCase());
  if (!user) return res.status(404).json({ error: "User not found" });

  const grouped = {};

  (user.logs || []).forEach(log => {
    if (!grouped[log.date]) {
      grouped[log.date] = { kwh: 0, co2: 0, points: 0, devices: [] };
    }
    grouped[log.date].kwh += Number(log.kwh);
    grouped[log.date].co2 += Number(log.co2 || 0);
    grouped[log.date].points += Number(log.points);
    grouped[log.date].devices.push(log.device);
  });

  res.json(grouped);
});

// Tips
app.get("/api/tips", (req, res) => {
  const tips = [
    "Turn off lights when you leave a room 💡",
    "Unplug chargers when not in use 🔌",
    "Use energy-efficient appliances ⚡",
    "Switch to LED bulbs 💡",
    "Limit AC use and open windows for fresh air 🌿",
    "Walk, cycle, or carpool instead of driving 🚴‍♂️"
  ];
  res.json(tips);
});

// Default route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// ---------------- START SERVER ----------------
const PORT = 5000;
app.listen(PORT, () => console.log(`✅ GreenGenie running on http://localhost:${PORT}`));
