"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const config_1 = require("./config");
const log_1 = __importDefault(require("./providers/log"));
const response_1 = __importDefault(require("./middlewares/response"));
const userDetail_1 = __importDefault(require("./middlewares/userDetail"));
const routes_1 = __importDefault(require("./routes"));
const common_1 = require("./common");
dotenv_1.default.config();
process.env.NODE_ENV = process.env.NODE_ENV || "development";
const corsOptions = {
    origin: (origin, callback) => {
        if (!(config_1.app.allowedHosts || []).length || (config_1.app.allowedHosts || []).includes(origin) || !origin) {
            callback(null, origin);
        }
        else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true,
};
const app = (0, express_1.default)();
app.disable("x-powered-by");
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: false }));
app.use((0, cors_1.default)(corsOptions));
const storageService = new common_1.StorageService();
storageService.createBuckets();
// Custom Middlewares
app.use(response_1.default);
app.use(userDetail_1.default);
const port = process.env.PORT || 4200;
app.use("/api", routes_1.default);
app.get("/", (req, res) => {
    res.send("Express + TypeScript Server");
});
app.listen(port, () => {
    log_1.default.info(`⚡️ Server is running at port:${port}`);
});
