import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const DICT_PATH = "../dictionaries/user/user_dict.txt";

function loadUserDict() {
  if (!fs.existsSync(DICT_PATH)) return new Set();

  return new Set(
    fs
      .readFileSync(DICT_PATH, "utf8")
      .split("\n")
      .map((w) => w.trim())
      .filter(Boolean)
  );
}

app.post("/api/check", async (req, res) => {
  const { text } = req.body;

  const userDict = loadUserDict();

  const params = new URLSearchParams({
    language: "ru",
    text,
  });

  const response = await fetch(process.env.LT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params,
  });

  const data = await response.json();

  const filtered = data.matches.filter((m) => {
    const word = m.context.text.substring(
      m.context.offset,
      m.context.offset + m.context.length
    );

    return !userDict.has(word);
  });

  data.matches = filtered;

  res.json(data);
});

app.post("/api/add-word", (req, res) => {
  const word = (req.body.word || "").trim();

  if (!word) {
    return res.status(400).json({ error: "Word is empty" });
  }

  try {
    fs.appendFileSync(DICT_PATH, word + "\n", "utf8");
    return res.json({ added: true });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

app.get("/api/dictionary", (req, res) => {
  try {
    if (!fs.existsSync(DICT_PATH)) {
      return res.json({ words: [] });
    }

    const words = fs
      .readFileSync(DICT_PATH, "utf8")
      .split("\n")
      .map((w) => w.trim())
      .filter(Boolean);

    res.json({ words });
  } catch (err) {
    console.error("DICT ERROR:", err);
    res.status(500).json({ error: String(err) });
  }
});

app.post("/api/dictionary/add", (req, res) => {
  const { word, dict } = req.body;

  if (!word || !dict) return res.status(400).json({ error: "Bad params" });

  const file = path.join(DICT_PATH, dict);

  fs.appendFileSync(file, word.trim() + "\n");

  res.json({ added: true });
});

app.post("/api/dictionary/delete", (req, res) => {
  const { word, dict } = req.body;

  if (!word || !dict) return res.status(400).json({ error: "Bad params" });

  const file = path.join(DICT_PATH, dict);

  const lines = fs
    .readFileSync(file, "utf8")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .filter((l) => l !== word);

  fs.writeFileSync(file, lines.join("\n") + "\n");

  res.json({ removed: true });
});

app.post("/api/dictionary/save", (req, res) => {
  const { dict, words } = req.body;

  if (!dict || !Array.isArray(words)) {
    return res.status(400).json({ error: "Bad params" });
  }

  const file = path.join(DICT_PATH, dict);

  const content =
    words
      .map((w) => w.trim())
      .filter(Boolean)
      .join("\n") + "\n";

  fs.writeFileSync(file, content);

  res.json({ saved: true });
});

app.delete("/api/dictionary/:word", (req, res) => {
  const word = req.params.word.trim();

  if (!fs.existsSync(DICT_PATH)) {
    return res.json({ success: true });
  }

  let words = fs
    .readFileSync(DICT_PATH, "utf8")
    .split("\n")
    .map((w) => w.trim())
    .filter(Boolean);

  words = words.filter((w) => w !== word);

  fs.writeFileSync(DICT_PATH, words.join("\n") + "\n", "utf8");

  res.json({ success: true });
});

app.listen(process.env.PORT, () => {
  console.log("Backend running on port", process.env.PORT);
});
