const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const path = require("path");
const fs = require('fs')
const http = require("http");
const DBConnection = require('./config/connect')
const { initSocket } = require("./realtime/socket");
const { processScheduledPublishes } = require("./utils/publishScheduler");

const app = express()
const server = http.createServer(app);
dotenv.config()

const PORT = Number(process.env.PORT) || 5000;
const frontendDistDir = path.join(__dirname, "..", "frontend", "dist");

//////middleware/////////
app.use(express.json())

const configuredOrigins = String(process.env.CORS_ORIGIN || process.env.APP_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (configuredOrigins.length === 0) return callback(null, true);
    if (configuredOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
}))

const uploadsDir = path.join(__dirname, "uploads");

// Create uploads folder if it doesn’t exist
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

app.use("/uploads", express.static(path.join(__dirname, "uploads")));


///ROUTES///
app.use('/api/admin', require('./routers/adminRoutes'))
app.use('/api/user', require('./routers/userRoutes'))
app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true });
});

if (fs.existsSync(frontendDistDir)) {
  app.use(express.static(frontendDistDir));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads') || req.path.startsWith('/socket.io')) {
      return next();
    }
    return res.sendFile(path.join(frontendDistDir, 'index.html'));
  });
}



initSocket(server);
const publishInterval = setInterval(() => {
  processScheduledPublishes().catch(() => {});
}, 60 * 1000);
publishInterval.unref();

async function startServer() {
  await DBConnection();
  server.listen(PORT, () => console.log(`running on ${PORT}`));
}

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Set a different PORT in backend/.env.`);
    return;
  }
  console.error("Server failed to start:", error.message);
});

startServer().catch((error) => {
  console.error("Startup failed:", error.message);
  process.exit(1);
});
