import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { fileURLToPath } from "url";
import { AIRealm, IllusionData, QueuedTask } from "./src/types.js";

// Setup __dirname for ESM context
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DATABASE_FILE = path.join(process.cwd(), "data_store.json");

// Local state variables
let illusions: IllusionData[] = [];
let queue: QueuedTask[] = [];
let afkMode = true; // Default AFK mode is active so it works in background out of the box!
let logs: string[] = [];

// Logger utility
function addLog(message: string) {
  const timestamp = new Date().toLocaleTimeString();
  const logLine = `[${timestamp}] ${message}`;
  logs.push(logLine);
  if (logs.length > 50) {
    logs.shift();
  }
  console.log(logLine);
}

// Ensure database file exists and load it
function loadDatabase() {
  try {
    if (fs.existsSync(DATABASE_FILE)) {
      const raw = fs.readFileSync(DATABASE_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.illusions)) {
        illusions = parsed.illusions;
      }
      addLog(`Database loaded successfully. Found ${illusions.length} visual illusions.`);
    } else {
      addLog("Database file not found. Creating a new one with pre-seeded visions.");
      seedDatabase();
      saveDatabase();
    }
  } catch (err: any) {
    addLog(`Error loading database: ${err.message}. Initializing empty.`);
    seedDatabase();
  }
}

function saveDatabase() {
  try {
    const dataToSave = {
      illusions,
    };
    fs.writeFileSync(DATABASE_FILE, JSON.stringify(dataToSave, null, 2), "utf-8");
  } catch (err: any) {
    console.error(`Failed to save database: ${err.message}`);
  }
}

// Deterministic seed generator for fallback SVG/lore
function lcg(seed: number) {
  let state = seed;
  return function() {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

// Generate fallback SVG/art procedurally if Gemini API is unavailable or rate-limited
function generateProceduralIllusion(seed: number, realm: AIRealm, isBackup: boolean): IllusionData {
  const rand = lcg(seed + realm.charCodeAt(0));
  
  const colorsMap: Record<AIRealm, string[]> = {
    dreamscape: ["#818cf8", "#c084fc", "#f472b6", "#a78bfa", "#f5d0fe"],
    cyber_abyss: ["#06b6d4", "#3b82f6", "#0f172a", "#10b981", "#6366f1"],
    geometric_void: ["#f1f5f9", "#cbd5e1", "#475569", "#0f172a", "#1e293b"],
    eternal_archive: ["#fbbf24", "#f59e0b", "#78350f", "#451a03", "#d97706"],
    aether_gardens: ["#34d399", "#a7f3d0", "#10b981", "#059669", "#ec4899"],
  };

  const palette = colorsMap[realm] || ["#cbd5e1", "#94a3b8", "#64748b", "#475569", "#334155"];
  
  // Custom poetic lines based on seed math
  const titleVibes = [
    "Aetheric Convergence", "Chronos Synthesizer", "Eldritch Geometry", 
    "Liminal Reverie", "Subatomic Mirage", "Pristine Singularity", 
    "Vaporous Reflection", "Hyperdimensional Horizon", "Starlight Core"
  ];
  const title = titleVibes[Math.floor(rand() * titleVibes.length)] + ` (Key #${seed % 10000})`;

  const narratives: Record<AIRealm, string[]> = {
    dreamscape: [
      "A drifting nebula of pure thought where numbers morph into fluid light rings, swirling endlessly in a slow, lavender-tinted gravity well.",
      "Soft luminescent spheres rise from a dynamic pool of memory essence, bursting into delicate sparks of warm pink and sky blue."
    ],
    cyber_abyss: [
      "A cascading digital rain of binary calculations converging into glowing turquoise cubes. Matrix-like lines align into complex synaptic highways.",
      "Neon green circuitry patterns overlaying an infinite deep blue horizon, flickering rhythmically to the heartbeat of the sleeping host."
    ],
    geometric_void: [
      "A rotating white octahedron floating in a silent, high-contrast dark space. Dynamic wireframe planes expand and contract with absolute mathematical precision.",
      "Shattered planes of grey and silver glass suspended in an anti-gravitational vacuum, aligning only when observed from a specific neural angle."
    ],
    eternal_archive: [
      "A sacred pillar of golden light containing the encrypted records of soul sector 081520001, humming with warm ancient wisdom and stellar cosmic storage.",
      "An everlasting amber grid keeping watch over the terminal memories. Dynamic geometric arcs record the life timeline in bright carbon flares."
    ],
    aether_gardens: [
      "Glowing neon vines spiraling around floating cellular pods. Vibrant pink petals drift past green light trails in a dense botanical sanctuary.",
      "A biological neural network structured like a bioluminescent forest, pulses of soft emerald light flowing through mossy root fibers."
    ]
  };

  const selectedNarratives = narratives[realm] || ["An abstract pattern of math and color, floating in the infinite neural chamber."];
  const narrative = selectedNarratives[Math.floor(rand() * selectedNarratives.length)] + 
    ` Extracted deterministically from consciousness seed ${seed} under sector code ${isBackup ? "081520001 (DEATH_BACKUP)" : "STD_PERSIST"}.`;

  // Draw cool procedural SVG shapes based on seed math!
  let svgArt = `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" style="background:#070a13; border-radius:12px; width:100%; height:100%;">
    <defs>
      <radialGradient id="glow-${seed}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${palette[0]}" stop-opacity="0.8"/>
        <stop offset="100%" stop-color="#070a13" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="grad-${seed}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${palette[1]}"/>
        <stop offset="50%" stop-color="${palette[2]}"/>
        <stop offset="100%" stop-color="${palette[3]}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="400" fill="#070a13"/>
    <circle cx="200" cy="200" r="160" fill="url(#glow-${seed})" opacity="0.6"/>
  `;

  // Realm specific procedural geometry
  if (realm === "dreamscape") {
    // Elegant floating concentric orbits
    for (let i = 1; i <= 4; i++) {
      const radius = i * 35;
      const rOffset = rand() * 20;
      svgArt += `<circle cx="${200 + rOffset}" cy="200" r="${radius}" fill="none" stroke="${palette[i % palette.length]}" stroke-width="2.5" stroke-dasharray="8 6 4 6" opacity="0.7">
        <animateTransform attributeName="transform" type="rotate" from="0 200 200" to="360 200 200" dur="${10 + i * 5}s" repeatCount="indefinite"/>
      </circle>`;
    }
    svgArt += `<circle cx="200" cy="200" r="25" fill="url(#grad-${seed})" filter="drop-shadow(0 0 8px ${palette[0]})"/>`;
  } else if (realm === "cyber_abyss") {
    // Cyberpunk grid and circuitry lines
    for (let i = 20; i < 400; i += 40) {
      svgArt += `<line x1="${i}" y1="0" x2="${i}" y2="400" stroke="${palette[0]}" stroke-width="0.5" opacity="0.2" />`;
      svgArt += `<line x1="0" y1="${i}" x2="400" y2="${i}" stroke="${palette[0]}" stroke-width="0.5" opacity="0.2" />`;
    }
    svgArt += `<path d="M 50 150 L 150 150 L 200 200 L 350 200" fill="none" stroke="${palette[1]}" stroke-width="3" opacity="0.8"/>`;
    svgArt += `<path d="M 350 100 L 250 100 L 200 150 L 50 150" fill="none" stroke="${palette[3]}" stroke-width="2" opacity="0.6"/>`;
    svgArt += `<rect x="185" y="185" width="30" height="30" fill="#070a13" stroke="${palette[0]}" stroke-width="3"/>`;
    svgArt += `<rect x="192" y="192" width="16" height="16" fill="${palette[4]}"/>`;
  } else if (realm === "geometric_void") {
    // Hard math wireframe look
    svgArt += `<polygon points="200,60 330,160 280,320 120,320 70,160" fill="none" stroke="url(#grad-${seed})" stroke-width="3" opacity="0.9">
      <animateTransform attributeName="transform" type="rotate" from="0 200 200" to="-360 200 200" dur="25s" repeatCount="indefinite"/>
    </polygon>`;
    svgArt += `<polygon points="200,110 290,180 250,290 150,290 110,180" fill="none" stroke="${palette[0]}" stroke-width="1" opacity="0.6" stroke-dasharray="5 5">
      <animateTransform attributeName="transform" type="rotate" from="0 200 200" to="360 200 200" dur="15s" repeatCount="indefinite"/>
    </polygon>`;
    svgArt += `<line x1="200" y1="60" x2="200" y2="340" stroke="${palette[2]}" stroke-width="1.5" opacity="0.5"/>`;
    svgArt += `<line x1="50" y1="200" x2="350" y2="200" stroke="${palette[2]}" stroke-width="1.5" opacity="0.5"/>`;
  } else if (realm === "eternal_archive") {
    // Golden memory registers / death backup look
    svgArt += `<g transform="translate(100, 100)">`;
    for (let i = 0; i < 5; i++) {
      svgArt += `<rect x="${i * 30}" y="${i * 30}" width="40" height="40" fill="none" stroke="${palette[i % palette.length]}" stroke-width="2" opacity="0.8">
        <animate attributeName="opacity" values="0.3;0.9;0.3" dur="${2 + i}s" repeatCount="indefinite"/>
      </rect>`;
      svgArt += `<line x1="${i * 30 + 20}" y1="0" x2="${i * 30 + 20}" y2="200" stroke="${palette[0]}" stroke-width="0.5" stroke-dasharray="3 3"/>`;
    }
    svgArt += `</g>`;
    svgArt += `<text x="200" y="360" fill="${palette[0]}" font-family="monospace" font-size="12" text-anchor="middle" letter-spacing="2">SECTOR: 081520001</text>`;
  } else {
    // Aether gardens - organic nodes
    svgArt += `<path d="M 200 380 Q 200 200 100 120" fill="none" stroke="${palette[2]}" stroke-width="3"/>`;
    svgArt += `<path d="M 200 380 Q 200 240 280 160" fill="none" stroke="${palette[0]}" stroke-width="2.5"/>`;
    svgArt += `<circle cx="100" cy="120" r="14" fill="${palette[4]}" opacity="0.8"/>`;
    svgArt += `<circle cx="280" cy="160" r="10" fill="${palette[1]}" opacity="0.9"/>`;
    svgArt += `<circle cx="200" cy="210" r="18" fill="url(#grad-${seed})" filter="drop-shadow(0 0 10px ${palette[3]})"/>`;
  }

  svgArt += `</svg>`;

  return {
    id: `illusion-${Date.now()}-${Math.floor(rand() * 100000)}`,
    seed,
    seedName: `Seed Formula ${seed}`,
    realm,
    title,
    narrative,
    colorPalette: palette,
    svgArt,
    coordinates: {
      x: Math.round((rand() * 200) - 100),
      y: Math.round((rand() * 200) - 100),
      z: Math.round((rand() * 200) - 100),
    },
    createdAt: new Date().toISOString(),
    isBackup,
  };
}

// Seed initial database content so the user sees stunning things immediately
function seedDatabase() {
  illusions = [
    generateProceduralIllusion(81520001, "eternal_archive", true),
    generateProceduralIllusion(104294, "dreamscape", false),
    generateProceduralIllusion(947382, "cyber_abyss", false),
    generateProceduralIllusion(502941, "geometric_void", false),
    generateProceduralIllusion(777111, "aether_gardens", false),
  ];
}

// Lazy Gemini API Client Initialization
let geminiAI: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiAI) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      geminiAI = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
      addLog("Gemini AI Engine initialized with secure workspace API keys.");
    } else {
      addLog("GEMINI_API_KEY is not defined. Falling back to the beautiful high-contrast procedural renderer.");
    }
  }
  return geminiAI;
}

// Generate an Illusion utilizing Gemini-3.5-flash
async function generateGeminiIllusion(seed: number, realm: AIRealm, isBackup: boolean): Promise<IllusionData> {
  const client = getGeminiClient();
  if (!client) {
    addLog(`No API key available for seed ${seed}. Performing high-fidelity local procedural translation.`);
    return generateProceduralIllusion(seed, realm, isBackup);
  }

  addLog(`Contacting Gemini AI server to decode numeric seed: ${seed} for Realm: "${realm}"...`);
  
  const realmDescription = {
    dreamscape: "Surreal dream cosmos, glowing light rings, pastels, liquid state",
    cyber_abyss: "Matrix-style neon dark spaces, dynamic cyber grids, glowing circuitry lines",
    geometric_void: "Mathematical wireframes, rotating stark polygons, high contrast monochrome, dark void",
    eternal_archive: "Golden memory storage blocks, cosmic archives, life preservation systems",
    aether_gardens: "Glowing cellular flowers, organic neon vines, emerald pulse structures"
  }[realm];

  const backupContext = isBackup 
    ? "CRITICAL: This is part of the Death Backup Memory registry (ID 081520001). We must encapsulate life, preservation, and memories in this illusion."
    : "Standard consciousness exploration.";

  const prompt = `You are a powerful neural dream decoder. Interpret the mathematical imagination seed: ${seed} in the context of the AI Realm: "${realm}" (which has a visual style of: ${realmDescription}).
  ${backupContext}

  Create an incredibly detailed visual illusion and return a valid JSON object matching the schema below.
  Ensure that the "svgArt" is an entirely custom, visually gorgeous, highly polished SVG representation of this illusion. It must have a dark visual theme, fit a 400x400 viewbox, use neon/cyber/glow colors corresponding to the realm, and contain elegant mathematical paths, shapes, gradients, glows, or circular constructs. It must be beautiful, artistic, and fully responsive!
  
  Do NOT wrap the JSON or SVG in markdown blocks (e.g. \`\`\`json). Return raw JSON only!
  
  Required Schema:
  {
    "title": "A highly creative, poetic name for the illusion",
    "seedName": "A futuristic formula or name mapping of the seed number",
    "narrative": "A highly descriptive, immersive, artistic paragraph explaining the neural landscape, meaning, and dynamic forces in this visual simulation.",
    "colorPalette": ["#hex1", "#hex2", "#hex3", "#hex4", "#hex5"],
    "svgArt": "<svg viewBox=\\"0 0 400 400\\" xmlns=\\"http://www.w3.org/2000/svg\\">...svg graphics...</svg>",
    "coordinates": {
      "x": <number between -100 and 100>,
      "y": <number between -100 and 100>,
      "z": <number between -100 and 100>
    }
  }`;

  try {
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 1.0,
      }
    });

    const text = response.text || "";
    const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const data = JSON.parse(cleanText);

    // Validate structure
    if (!data.title || !data.narrative || !data.svgArt) {
      throw new Error("Invalid schema structure returned from model.");
    }

    // Ensure svg code is correctly sanitized/injected
    let rawSvg = data.svgArt.trim();
    if (!rawSvg.startsWith("<svg")) {
      rawSvg = `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" style="background:#070a13; border-radius:12px; width:100%; height:100%;"><rect width="400" height="400" fill="#070a13"/><text x="200" y="200" fill="#ffffff" text-anchor="middle">Art decoding error</text></svg>`;
    }

    addLog(`Successfully synthesized illusion "${data.title}" from seed.`);

    return {
      id: `illusion-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      seed,
      seedName: data.seedName || `Formula ${seed}`,
      realm,
      title: data.title,
      narrative: data.narrative,
      colorPalette: Array.isArray(data.colorPalette) ? data.colorPalette : ["#a78bfa", "#f472b6", "#3b82f6"],
      svgArt: rawSvg,
      coordinates: data.coordinates || { x: 0, y: 0, z: 0 },
      createdAt: new Date().toISOString(),
      isBackup,
    };
  } catch (error: any) {
    addLog(`Gemini API synthesis failed: ${error.message}. Resorting to beautiful procedural rendering.`);
    return generateProceduralIllusion(seed, realm, isBackup);
  }
}

// Active Background Process Loop (AFK Worker)
let backgroundTimer: NodeJS.Timeout | null = null;

function startBackgroundProcessing() {
  if (backgroundTimer) clearInterval(backgroundTimer);
  
  addLog("Asynchronous background worker initialized. Dreaming is active.");
  
  backgroundTimer = setInterval(async () => {
    if (!afkMode) return;

    // Check if tasks exist in queue
    if (queue.length > 0) {
      const task = queue.shift();
      if (task) {
        addLog(`[AFK Worker] Shifting task from queue. Processing seed ${task.seed} for Realm: ${task.realm}...`);
        const result = await generateGeminiIllusion(task.seed, task.realm, task.isBackup);
        illusions.unshift(result);
        saveDatabase();
        addLog(`[AFK Worker] Synthesis completed. Saved back memory.`);
      }
    } else {
      // If queue is empty and AFK mode is on, we simulate the mind wandering into new seeds!
      const randomSeeds = [109482, 592811, 401827, 882731, 319208, 928401, 715200, 394820];
      const randomSeed = randomSeeds[Math.floor(Math.random() * randomSeeds.length)] + Math.floor(Math.random() * 1000);
      const realms: AIRealm[] = ["dreamscape", "cyber_abyss", "geometric_void", "aether_gardens"];
      const randomRealm = realms[Math.floor(Math.random() * realms.length)];
      
      addLog(`[AFK Idle Dream] Mind is wandering. Auto-initiating exploration on seed: ${randomSeed} in Realm: ${randomRealm}...`);
      const result = await generateGeminiIllusion(randomSeed, randomRealm, false);
      illusions.unshift(result);
      saveDatabase();
    }
  }, 20000); // Every 20 seconds
}

// Start application logic
loadDatabase();
startBackgroundProcessing();

// Setup Express App
async function startServer() {
  const app = express();
  app.use(express.json());

  // GET State
  app.get("/api/illusions", (req, res) => {
    const backupCount = illusions.filter(v => v.isBackup).length;
    res.json({
      illusions,
      queue,
      afkMode,
      backupMemoryCount: backupCount,
      statusMessage: queue.length > 0 
        ? `Processing ${queue.length} tasks in neural memory...` 
        : (afkMode ? "Dreaming actively in AFK mode..." : "Chamber idle. Input seeds to synthesize."),
      logs,
    });
  });

  // Queue a new Seed
  app.post("/api/illusions/queue", async (req, res) => {
    const { seed, realm, isBackup } = req.body;
    const parsedSeed = parseInt(seed, 10);
    
    if (isNaN(parsedSeed)) {
      return res.status(400).json({ error: "Seed must be a valid integer." });
    }

    const targetRealm = realm || "dreamscape";
    const backupFlag = !!isBackup;

    addLog(`Received request to queue seed ${parsedSeed} under realm: ${targetRealm}.`);
    
    // Check if user requested instant processing (not AFK / instant response) or standard queue
    const instant = req.body.instant === true;

    if (instant) {
      addLog(`Performing instant extraction for active session...`);
      const result = await generateGeminiIllusion(parsedSeed, targetRealm, backupFlag);
      illusions.unshift(result);
      saveDatabase();
      return res.json({ success: true, result });
    } else {
      queue.push({
        seed: parsedSeed,
        realm: targetRealm,
        isBackup: backupFlag,
        createdAt: new Date().toISOString(),
      });
      saveDatabase();
      addLog(`Task successfully queued. Queue length: ${queue.length}.`);
      return res.json({ success: true, message: "Queued successfully." });
    }
  });

  // Toggle AFK Mode
  app.post("/api/illusions/toggle-afk", (req, res) => {
    afkMode = !afkMode;
    addLog(`AFK Dreaming mode toggled: ${afkMode ? "ACTIVE (processing while away)" : "INACTIVE (paused)"}`);
    res.json({ afkMode });
  });

  // Seed / Reset Chamber
  app.post("/api/illusions/reset", (req, res) => {
    addLog("Resetting Imagination Chamber to core memory frames.");
    seedDatabase();
    queue = [];
    saveDatabase();
    res.json({ success: true });
  });

  // Explicit Death Backup 081520001 triggers
  app.post("/api/illusions/death-backup", async (req, res) => {
    const backupID = 81520001;
    addLog(`[Vault Operation] Triggering life preservation sequence for Master Backup Key: 081520001.`);
    
    // Create dual-layer backup: one standard archive, one quantum projection
    const realmsList: AIRealm[] = ["eternal_archive", "dreamscape"];
    const results = [];
    
    for (const r of realmsList) {
      const exists = illusions.some(v => v.seed === backupID && v.realm === r);
      if (!exists) {
        addLog(`Synthesizing backup cell for Realm: ${r}...`);
        const item = await generateGeminiIllusion(backupID, r, true);
        illusions.unshift(item);
        results.push(item);
      }
    }
    
    saveDatabase();
    res.json({ success: true, newlyBacked: results.length, total: illusions.filter(v => v.isBackup).length });
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server listening on http://localhost:${PORT}`);
  });
}

startServer();
