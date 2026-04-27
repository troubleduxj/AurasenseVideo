import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { extractFromUrl } from "./backend-extractors.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Platform specific extractor via our new service
  app.post("/api/extract-url", async (req, res) => {
    try {
      const { url } = req.body;
      console.log("Extracting URL:", url);
      if (!url) return res.status(400).json({ error: "URL is required" });
      
      const result = await extractFromUrl(url);
      console.log("Extraction result ok for:", url);
      res.json(result);
    } catch (e: any) {
      console.error("Extract error:", e);
      res.status(500).json({ error: e.message });
    }
  });

  // API route to proxy fetch requests to bypass CORS
  app.post("/api/fetch-url", async (req, res) => {
    try {
      const { url } = req.body;
      if (!url) {
        return res.status(400).json({ error: "URL is required" });
      }

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8'
        }
      });
      
      const text = await response.text();
      res.json({ html: text });
    } catch (e: any) {
      console.error("Fetch error:", e);
      res.status(500).json({ error: e.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // production static serving
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
