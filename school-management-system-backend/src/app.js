import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import { rateLimit } from "express-rate-limit";

// Imports Router Files
import authRouter from "./routes/auth.routes.js";
import studentsRouter from "./routes/students.routes.js";
import teachersRouter from "./routes/teachers.routes.js";
import financeRouter from "./routes/finance.routes.js";
import admissionsRouter from "./routes/admissions.routes.js";
import academicsRouter from "./routes/academics.routes.js";
import auditLogsRouter from "./routes/audit-logs.routes.js";
import communicationRouter from "./routes/communication.routes.js";
import notificationsRouter from "./routes/notifications.routes.js";
import parentsRouter from "./routes/parents.routes.js";
import superAdminRouter from "./routes/super-admin.routes.js";
import schoolRouter from "./routes/school.routes.js";
import uploadRouter from "./routes/upload.routes.js";
import libraryRouter from "./routes/library.routes.js";
import transportRouter from "./routes/transport.routes.js";
import certificatesRouter from "./routes/certificates.routes.js";
import automationRouter from "./routes/automation.routes.js";

// Global Error Handler
import errorHandler from "./middlewares/error.middleware.js";
import { resolveTenant } from "./middlewares/tenant.middleware.js";

const app = express();

// Serve uploaded static files with cross-origin headers for Web & Flutter CanvasKit
app.use("/uploads", (_req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    next();
}, express.static(path.join(process.cwd(), "public", "uploads")));

app.use(resolveTenant);

// Security Middlewares
app.use(helmet());
// Allow the configured web app plus any localhost port used by Flutter web
// dev servers. Native mobile clients send no Origin header and are allowed.
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        if (process.env.NODE_ENV !== "production" && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
            return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true
}));

// Rate limiter
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 2000, // Limit each IP to 2000 requests per window
    standardHeaders: "draft-7",
    legacyHeaders: false
});
app.use("/api", limiter);

// Request parsing
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));

// Route Groups Definition
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/students", studentsRouter);
app.use("/api/v1/teachers", teachersRouter);
app.use("/api/v1/parents", parentsRouter);
app.use("/api/v1/finance", financeRouter);
app.use("/api/v1/admissions", admissionsRouter);
app.use("/api/v1/academics", academicsRouter);
app.use("/api/v1/audit-logs", auditLogsRouter);
app.use("/api/v1/communication", communicationRouter);
app.use("/api/v1/notifications", notificationsRouter);
app.use("/api/v1/super-admin", superAdminRouter);
app.use("/api/v1/school", schoolRouter);
app.use("/api/v1/upload", uploadRouter);
app.use("/api/v1/library", libraryRouter);
app.use("/api/v1/transport", transportRouter);
app.use("/api/v1/certificates", certificatesRouter);
app.use("/api/v1/automation", automationRouter);

// Global Error Middleware
app.use(errorHandler);

export default app;
