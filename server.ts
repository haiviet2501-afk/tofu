import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { DIY_BLUEPRINTS } from './src/data/diyProjects';
import { BugReportRecord, CloudProject, MarketplaceOrder } from './src/types/iot';
import {
  generateBlueprintDirectoryHtml,
  generateBlueprintPageHtml,
  generateCourseDirectoryHtml,
  generateCoursePageHtml,
  generateSitemapXml,
} from './src/utils/seoBuilder';

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'server-data');
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const BUG_REPORTS_FILE = path.join(DATA_DIR, 'bug-reports.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function seedProjects(): CloudProject[] {
  const now = new Date().toISOString();
  const weatherBp =
    DIY_BLUEPRINTS.find((b) => b.id === 'diy-esp32-weather-station') ?? DIY_BLUEPRINTS[0];
  const radarBp =
    DIY_BLUEPRINTS.find((b) => b.id === 'diy-ultrasonic-radar') ?? DIY_BLUEPRINTS[0];
  const greenhouseBp =
    DIY_BLUEPRINTS.find((b) => b.id === 'diy-greenhouse-climate') ?? DIY_BLUEPRINTS[0];

  return [
    {
      id: 'proj-seed-weather',
      name: 'ESP32 Environmental Telemetry Node',
      description: 'Shared I2C weather node with BME280, SSD1306 OLED, and Wi-Fi MQTT telemetry.',
      mcuId: weatherBp.mcuId,
      placedComponents: weatherBp.presetComponents,
      wires: weatherBp.presetWires,
      code: weatherBp.starterCode,
      notes: 'Rev 1.2: Verified 3.3V I2C bus sharing at 400kHz.',
      version: 'v1.2',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'proj-seed-radar',
      name: 'Arduino UNO Ultrasonic Radar Scanner',
      description: '180-degree SG90 servo sweep with HC-SR04 sonar and acoustic proximity buzzer.',
      mcuId: radarBp.mcuId,
      placedComponents: radarBp.presetComponents,
      wires: radarBp.presetWires,
      code: radarBp.starterCode,
      notes: 'Alert threshold tuned to 30 cm.',
      version: 'v1.0',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'proj-seed-greenhouse',
      name: 'Pico W Greenhouse Climate Controller',
      description: 'MicroPython climate loop with DHT22, LDR luminance sensing, and SSD1306 display.',
      mcuId: greenhouseBp.mcuId,
      placedComponents: greenhouseBp.presetComponents,
      wires: greenhouseBp.presetWires,
      code: greenhouseBp.starterCode,
      notes: 'Fan hysteresis threshold set at 28C.',
      version: 'v1.1',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function readProjects(): CloudProject[] {
  ensureDataDir();
  if (!fs.existsSync(PROJECTS_FILE)) {
    const seeded = seedProjects();
    fs.writeFileSync(PROJECTS_FILE, JSON.stringify(seeded, null, 2), 'utf-8');
    return seeded;
  }
  try {
    const raw = fs.readFileSync(PROJECTS_FILE, 'utf-8');
    return JSON.parse(raw) as CloudProject[];
  } catch {
    return seedProjects();
  }
}

function writeProjects(projects: CloudProject[]) {
  ensureDataDir();
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify(projects, null, 2), 'utf-8');
}

function readOrders(): MarketplaceOrder[] {
  ensureDataDir();
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2), 'utf-8');
    return [];
  }
  try {
    return JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf-8')) as MarketplaceOrder[];
  } catch {
    return [];
  }
}

function writeOrders(orders: MarketplaceOrder[]) {
  ensureDataDir();
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), 'utf-8');
}

function readBugReports(): BugReportRecord[] {
  ensureDataDir();
  if (!fs.existsSync(BUG_REPORTS_FILE)) {
    fs.writeFileSync(BUG_REPORTS_FILE, JSON.stringify([], null, 2), 'utf-8');
    return [];
  }
  try {
    return JSON.parse(fs.readFileSync(BUG_REPORTS_FILE, 'utf-8')) as BugReportRecord[];
  } catch {
    return [];
  }
}

function writeBugReports(reports: BugReportRecord[]) {
  ensureDataDir();
  fs.writeFileSync(BUG_REPORTS_FILE, JSON.stringify(reports, null, 2), 'utf-8');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Cloud Project Storage API
  app.get('/api/projects', (_req, res) => {
    res.json({ projects: readProjects() });
  });

  app.post('/api/projects', (req, res) => {
    const body = req.body as Partial<CloudProject>;
    if (!body.name || !body.mcuId) {
      res.status(400).json({ error: 'Project name and mcuId are required.' });
      return;
    }
    const projects = readProjects();
    const now = new Date().toISOString();
    const project: CloudProject = {
      id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: String(body.name).trim(),
      description: String(body.description ?? '').trim(),
      mcuId: String(body.mcuId),
      placedComponents: Array.isArray(body.placedComponents) ? body.placedComponents : [],
      wires: Array.isArray(body.wires) ? body.wires : [],
      code: String(body.code ?? ''),
      notes: String(body.notes ?? ''),
      version: String(body.version ?? 'v1.0'),
      createdAt: now,
      updatedAt: now,
    };
    projects.unshift(project);
    writeProjects(projects);
    res.status(201).json({ project });
  });

  app.put('/api/projects/:id', (req, res) => {
    const { id } = req.params;
    const projects = readProjects();
    const idx = projects.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const body = req.body as Partial<CloudProject>;
    const updated: CloudProject = {
      ...projects[idx],
      name: body.name !== undefined ? String(body.name).trim() || projects[idx].name : projects[idx].name,
      description:
        body.description !== undefined ? String(body.description).trim() : projects[idx].description,
      mcuId: body.mcuId !== undefined ? String(body.mcuId) : projects[idx].mcuId,
      placedComponents: Array.isArray(body.placedComponents)
        ? body.placedComponents
        : projects[idx].placedComponents,
      wires: Array.isArray(body.wires) ? body.wires : projects[idx].wires,
      code: body.code !== undefined ? String(body.code) : projects[idx].code,
      notes: body.notes !== undefined ? String(body.notes) : projects[idx].notes,
      version: body.version !== undefined ? String(body.version) : projects[idx].version,
      id: projects[idx].id,
      createdAt: projects[idx].createdAt,
      updatedAt: new Date().toISOString(),
    };
    projects[idx] = updated;
    writeProjects(projects);
    res.json({ project: updated });
  });

  app.delete('/api/projects/:id', (req, res) => {
    const { id } = req.params;
    const projects = readProjects();
    const filtered = projects.filter((p) => p.id !== id);
    if (filtered.length === projects.length) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    writeProjects(filtered);
    res.json({ deleted: id });
  });

  // Marketplace Orders API
  app.get('/api/orders', (_req, res) => {
    res.json({ orders: readOrders() });
  });

  app.post('/api/orders', (req, res) => {
    const body = req.body as Partial<MarketplaceOrder>;
    if (!body.customerName || !body.email || !body.shippingAddress || !Array.isArray(body.items) || body.items.length === 0) {
      res.status(400).json({ error: 'Customer details, shipping address, and at least one item are required.' });
      return;
    }
    const orders = readOrders();
    const order: MarketplaceOrder = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: String(body.customerName).trim(),
      email: String(body.email).trim(),
      shippingAddress: String(body.shippingAddress).trim(),
      shippingTier: body.shippingTier === 'Express Lab' ? 'Express Lab' : 'Standard',
      items: body.items,
      subtotalUsd: Number(body.subtotalUsd ?? 0),
      shippingUsd: Number(body.shippingUsd ?? 0),
      totalUsd: Number(body.totalUsd ?? 0),
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
    };
    orders.unshift(order);
    writeOrders(orders);
    res.status(201).json({ order });
  });

  // Gemini AI MCU Firmware Coding & Debugging Endpoint
  app.post('/api/ai/assist', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in environment secrets. Add your Gemini API key in Settings > Secrets to use firmware generation and debugging.',
      });
      return;
    }

    const {
      mode,
      mcuName,
      mcuArchitecture,
      mcuVoltage,
      mcuLanguage,
      targetMcuName,
      wiredSummary,
      currentCode,
      prompt,
    } = req.body as {
      mode: 'generate' | 'debug' | 'port';
      mcuName: string;
      mcuArchitecture: string;
      mcuVoltage: number;
      mcuLanguage: string;
      targetMcuName?: string;
      wiredSummary: string;
      currentCode: string;
      prompt: string;
    };

    if (!prompt && mode !== 'port') {
      res.status(400).json({ error: 'Please describe what you want to build or paste the error/issue to debug.' });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = `You are a senior embedded systems & IoT hardware/firmware engineer.
Target Microcontroller: ${mcuName} (${mcuArchitecture}, ${mcuVoltage}V logic, primary toolchain: ${mcuLanguage}).
Active Circuit Wiring:
${wiredSummary || 'No external modules wired yet.'}

Your job is to produce clean, compilable, hardware-safe firmware and concise electrical/software diagnostics.
- Respect pin numbers, I2C/SPI/UART peripheral assignments, and ${mcuVoltage}V logic level constraints.
- Avoid blocking delay() patterns where non-blocking millis() or RTOS tasks are better when timing matters.
- Always respond in valid JSON matching the requested schema.`;

      const userContent =
        mode === 'debug'
          ? `Mode: DEBUG & FIX CODE / HARDWARE ISSUE\nIssue/Log:\n${prompt}\n\nCurrent Code:\n${currentCode}`
          : mode === 'port'
          ? `Mode: PORT FIRMWARE TO ${targetMcuName ?? mcuName}\nAdditional Notes: ${prompt || 'Adapt pinout, voltage logic, and libraries cleanly.'}\n\nSource Code:\n${currentCode}`
          : `Mode: GENERATE FIRMWARE\nRequest:\n${prompt}\n\nExisting Editor Code (if any):\n${currentCode}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userContent,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              explanation: {
                type: Type.STRING,
                description: 'Concise engineering explanation of the firmware architecture or root cause fix.',
              },
              diagnostics: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Specific hardware pin checks, library dependencies, or electrical cautions.',
              },
              language: {
                type: Type.STRING,
                description: 'Language/framework used (e.g. Arduino C++, MicroPython, Python gpiozero, STM32 HAL).',
              },
              code: {
                type: Type.STRING,
                description: 'Complete ready-to-compile firmware source code.',
              },
            },
            required: ['explanation', 'diagnostics', 'language', 'code'],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini returned an empty response.' });
        return;
      }

      const cleanedJson = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      const parsed = JSON.parse(cleanedJson) as {
        explanation?: unknown;
        diagnostics?: unknown;
        language?: unknown;
        code?: unknown;
      };

      res.json({
        explanation: String(parsed.explanation ?? 'Firmware analysis completed.'),
        diagnostics: Array.isArray(parsed.diagnostics)
          ? parsed.diagnostics.map((d) => String(d))
          : [],
        language: String(parsed.language ?? mcuLanguage),
        code: String(parsed.code ?? currentCode),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected Gemini API error';
      const status =
        message.includes('API_KEY_INVALID') || message.includes('400')
          ? 400
          : message.includes('PERMISSION_DENIED') || message.includes('403')
          ? 403
          : message.includes('RESOURCE_EXHAUSTED') || message.includes('429')
          ? 429
          : 500;
      res.status(status).json({ error: message });
    }
  });

  // Bug Report Channel API
  app.get('/api/bug-reports', (_req, res) => {
    res.json({ reports: readBugReports() });
  });

  app.post('/api/bug-reports', (req, res) => {
    const body = req.body as Partial<BugReportRecord>;
    const title = String(body.title ?? '').trim();
    const description = String(body.description ?? '').trim();
    if (!title || title.length < 3 || !description || description.length < 6) {
      res.status(400).json({
        error: 'Please enter a short bug title (min 3 chars) and clear reproduction steps (min 6 chars).',
      });
      return;
    }

    const allowedCategories = ['Simulator', 'Marketplace', 'Academy', '3D Performance', 'Other'] as const;
    const allowedSeverities = ['Low', 'Medium', 'High'] as const;
    const category = allowedCategories.includes(body.category as (typeof allowedCategories)[number])
      ? (body.category as BugReportRecord['category'])
      : 'Other';
    const severity = allowedSeverities.includes(body.severity as (typeof allowedSeverities)[number])
      ? (body.severity as BugReportRecord['severity'])
      : 'Medium';

    const reports = readBugReports();
    const record: BugReportRecord = {
      id: `BUG-${Math.floor(1000 + Math.random() * 9000)}`,
      title: title.slice(0, 140),
      category,
      severity,
      description: description.slice(0, 2000),
      pageHash: body.pageHash ? String(body.pageHash).slice(0, 80) : undefined,
      contactEmail: body.contactEmail ? String(body.contactEmail).trim().slice(0, 120) : undefined,
      createdAt: new Date().toISOString(),
      status: 'Open',
    };
    reports.unshift(record);
    writeBugReports(reports);
    res.status(201).json({ report: record });
  });

  // Search Engine Friendly / Prerendered HTML & Sitemap Routes
  const getBaseUrl = (req: express.Request) => {
    const envUrl = process.env.APP_URL;
    if (envUrl && envUrl !== 'MY_APP_URL') return envUrl.replace(/\/$/, '');
    const host = req.get('host') ?? `localhost:${PORT}`;
    const proto = req.protocol || 'http';
    return `${proto}://${host}`;
  };

  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseUrl(req);
    res.type('text/plain').send(`User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    res.type('application/xml').send(generateSitemapXml(getBaseUrl(req)));
  });

  app.get('/courses', (req, res) => {
    res.type('html').send(generateCourseDirectoryHtml(getBaseUrl(req)));
  });

  app.get('/courses/:id', (req, res) => {
    const html = generateCoursePageHtml(req.params.id, getBaseUrl(req));
    if (!html) {
      res.status(404).type('html').send(generateCourseDirectoryHtml(getBaseUrl(req)));
      return;
    }
    res.type('html').send(html);
  });

  app.get('/blueprints', (req, res) => {
    res.type('html').send(generateBlueprintDirectoryHtml(getBaseUrl(req)));
  });

  app.get('/blueprints/:id', (req, res) => {
    const html = generateBlueprintPageHtml(req.params.id, getBaseUrl(req));
    if (!html) {
      res.status(404).type('html').send(generateBlueprintDirectoryHtml(getBaseUrl(req)));
      return;
    }
    res.type('html').send(html);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CircuitForge Studio server running on http://localhost:${PORT}`);
  });
}

startServer();
