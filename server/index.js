require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const cron = require("node-cron");
const fs = require("fs");
const DB_FILE = "./db.json";

function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ scheduled: [] }));
  }
  return JSON.parse(fs.readFileSync(DB_FILE));
}

function saveDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

const instagram = require("./platforms/instagram");
const linkedin = require("./platforms/linkedin");
const twitter = require("./platforms/twitter");

const app = express();
app.use(cors());
app.use(express.json());

// let scheduledPosts = [];

app.post("/publish", async (req, res) => {
  try {
    const { platforms, imageUrl, captions } = req.body;

    for (let p of platforms) {
      if (p === "instagram")
        await instagram.publish(imageUrl, captions.instagram);
      if (p === "linkedin")
        await linkedin.publish(imageUrl, captions.linkedin);
      if (p === "twitter")
        await twitter.publish(imageUrl, captions.twitter);
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/schedule", async (req, res) => {
  const { runAt, data } = req.body;

  const db = loadDB();
  db.scheduled.push({
    id: uuidv4(),
    runAt,
    data
  });

  saveDB(db);

  res.json({ scheduled: true });
});

cron.schedule("* * * * *", async () => {
  const now = Date.now();
  const db = loadDB();

  for (let post of db.scheduled) {
    if (now >= post.runAt) {

      const { platforms, imageUrl, captions } = post.data;

      for (let p of platforms) {
        if (p === "instagram")
          await instagram.publish(imageUrl, captions.instagram);

        if (p === "linkedin")
          await linkedin.publish(imageUrl, captions.linkedin);

        if (p === "twitter")
          await twitter.publish(imageUrl, captions.twitter);
      }

      db.scheduled = db.scheduled.filter(p => p.id !== post.id);
      saveDB(db);
    }
  }
});

app.listen(process.env.PORT, () =>
  console.log("Server running on port " + process.env.PORT)
);