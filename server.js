const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { MongoClient } = require("mongodb");

const app = express();

/* -------------------- MIDDLEWARE -------------------- */
app.use(cors());
app.use(express.json());

/* -------------------- DB SETUP -------------------- */
if (!process.env.MONGO_URI) {
  console.error("❌ MONGO_URI missing in .env");
  process.exit(1);
}

const client = new MongoClient(process.env.MONGO_URI);

let db;

/* -------------------- CONNECT DB -------------------- */
async function connectDB() {
  try {
    await client.connect();
    db = client.db("portfolioDB"); // your DB name
    console.log("✅ MongoDB Connected");
  } catch (err) {
    console.error("❌ DB Connection Error:", err.message);
    process.exit(1);
  }
}

connectDB();

/* -------------------- ROUTES -------------------- */

// Test route
app.get("/", (req, res) => {
  res.send("API Running");
});

// Contact route
app.post("/api/contact", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // validation
    if (!name || !email || !message) {
      return res.status(400).json({ msg: "All fields required" });
    }

    const contactData = {
      name,
      email,
      message,
      createdAt: new Date(),
    };

    const collection = db.collection("contacts");

    await collection.insertOne(contactData);

    res.status(201).json({ msg: "Message saved successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

/* -------------------- START SERVER -------------------- */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});