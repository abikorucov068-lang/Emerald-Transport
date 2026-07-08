import "dotenv/config";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { db } from "./src/db/index.ts";
import { quotes } from "./src/db/schema.ts";

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json());

// Deterministic Freight Calculation Helper
function calculateEstimatedCost(origin: string, destination: string, weight: number, volume: number, mode: string): number {
  let basePrice = 0;
  let weightRate = 0;
  let volumeRate = 0;

  switch (mode) {
    case 'air':
      basePrice = 500;
      weightRate = 2.50;
      volumeRate = 75;
      break;
    case 'ocean':
      basePrice = 300;
      weightRate = 0.08;
      volumeRate = 8;
      break;
    case 'rail':
      basePrice = 200;
      weightRate = 0.10;
      volumeRate = 12;
      break;
    case 'road':
    default:
      basePrice = 150;
      weightRate = 0.15;
      volumeRate = 15;
      break;
  }

  const combined = (origin + destination).toLowerCase();
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash += combined.charCodeAt(i);
  }
  const distanceKm = 500 + (hash % 4500);

  const cost = basePrice + (weight * weightRate) + (volume * volumeRate) + (distanceKm * 0.05);
  return Math.round(cost);
}

// 1. Health Endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// 2. Public Freight Cost Calculation API
app.post("/api/quotes/calculate", async (req, res) => {
  try {
    const { name, email, origin, destination, weight, volume, transportMode } = req.body;

    if (!origin || !destination || !weight || !volume || !transportMode) {
      return res.status(400).json({ error: "Missing required shipping parameters" });
    }

    const estimatedCost = calculateEstimatedCost(origin, destination, Number(weight), Number(volume), transportMode);

    // Save Quote to PostgreSQL
    const insertedQuotes = await db.insert(quotes)
      .values({
        name: name || "Guest Client",
        email: email || "guest@emerald.az",
        origin,
        destination,
        weight: Number(weight),
        volume: Number(volume),
        transportMode,
        estimatedCost,
        status: 'pending'
      })
      .returning();

    return res.json({
      success: true,
      quote: insertedQuotes[0],
    });
  } catch (error: any) {
    console.error("Error in quotes/calculate:", error);
    return res.status(500).json({ error: "Database failure during quote calculation." });
  }
});

// Vite & Static Asset Handling Middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
