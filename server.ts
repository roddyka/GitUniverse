import express from "express";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import path from "path";
import axios from "axios";

const DB_FILE = path.resolve(process.cwd(), "planets.json");

// Initialize DB file if not exists
if (!fs.existsSync(DB_FILE)) {
  const initialPlanets = [
    {
      id: 1,
      name: "react",
      full_name: "facebook/react",
      description: "The library for web and native user interfaces.",
      stars: 220000,
      forks: 45000,
      language: "JavaScript",
      owner: "facebook",
      url: "https://github.com/facebook/react",
      population: 265000,
      position: [0, 0, 0]
    },
    {
      id: 2,
      name: "three.js",
      full_name: "mrdoob/three.js",
      description: "JavaScript 3D Library.",
      stars: 98000,
      forks: 34000,
      language: "JavaScript",
      owner: "mrdoob",
      url: "https://github.com/mrdoob/three.js",
      population: 132000,
      position: [40, 20, -30]
    }
  ];
  fs.writeFileSync(DB_FILE, JSON.stringify(initialPlanets, null, 2));
}

async function startServer() {
  const app = express();
  const PORT = 3001;

  app.use(express.json());

  // API Routes
  app.get("/api/planets", (req, res) => {
    try {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      res.json(JSON.parse(data));
    } catch (error) {
      res.status(500).json({ error: "Failed to read database" });
    }
  });

  app.post("/api/planets", (req, res) => {
    try {
      const newPlanet = req.body;
      const data = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
      
      // Check if already exists
      const exists = data.find((p: any) => p.full_name === newPlanet.full_name);
      if (!exists) {
        data.push(newPlanet);
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
      }
      
      res.json({ success: true, planet: newPlanet });
    } catch (error) {
      res.status(500).json({ error: "Failed to save planet" });
    }
  });

  app.get("/api/github/user/:username", async (req, res) => {
    const { username } = req.params;
    const token = req.headers.authorization?.replace('token ', '');
    try {
      // Fetch public repos
      const headers: any = {
        'User-Agent': 'GitUniverse-App'
      };
      if (token) {
        headers['Authorization'] = `token ${token}`;
      }
      const response = await axios.get(`https://api.github.com/users/${username}/repos?per_page=30&sort=updated`, {
        headers
      });
      
      const repos = response.data.map((repo: any) => ({
        id: repo.id,
        name: repo.name,
        full_name: repo.full_name,
        description: repo.description,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        language: repo.language,
        owner: repo.owner.login,
        url: repo.html_url,
        population: repo.stargazers_count + repo.forks_count + 1, 
      }));
      res.json(repos);
    } catch (error: any) {
      const status = error.response?.status || 500;
      const message = error.response?.data?.message || error.message;
      console.error(`GitHub API Error [${status}]: ${message}`);
      
      if (status === 403 && message.includes("rate limit")) {
        res.status(403).json({ error: "GitHub API rate limit exceeded. Please try again later or wait an hour." });
      } else {
        res.status(status).json({ error: message });
      }
    }
  });

  app.post("/api/seed", async (req, res) => {
    const token = req.headers.authorization?.replace('token ', '');
    const famousUsers = [
      'torvalds', 'gaearon', 'mrdoob', 'yyx990803', 'tj', 
      'sindresorhus', 'addyosmani', 'paulirish', 'danabramov', 'taylorotwell',
      'antirez', 'defunkt', 'mojombo', 'schacon', 'mattt'
    ];
    
    let addedCount = 0;
    try {
      const data = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));

      for (const user of famousUsers) {
        try {
          // Fetch top 8 repos for each famous user
          const headers: any = { 'User-Agent': 'GitUniverse-App' };
          if (token) {
            headers['Authorization'] = `token ${token}`;
          }
          const response = await axios.get(`https://api.github.com/users/${user}/repos?per_page=8&sort=stars`, {
            headers
          });
          
          for (const repo of response.data) {
            const exists = data.find((p: any) => p.full_name === repo.full_name);
            if (!exists) {
              data.push({
                id: repo.id,
                name: repo.name,
                full_name: repo.full_name,
                description: repo.description,
                stars: repo.stargazers_count,
                forks: repo.forks_count,
                language: repo.language,
                owner: repo.owner.login,
                url: repo.html_url,
                population: repo.stargazers_count + repo.forks_count + 1,
                position: [
                  (Math.random() - 0.5) * 400,
                  (Math.random() - 0.5) * 200,
                  (Math.random() - 0.5) * 400
                ]
              });
              addedCount++;
            }
          }
        } catch (e: any) {
          console.error(`Failed to seed user ${user}: ${e.message}`);
          if (e.response?.status === 403) break; // Stop if rate limited
        }
      }
      
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
      res.json({ success: true, added: addedCount });
    } catch (error) {
      res.status(500).json({ error: "Seeding failed" });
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
    app.use(express.static(path.resolve(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(process.cwd(), "dist/index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
