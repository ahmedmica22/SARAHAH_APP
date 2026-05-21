import "./config/env.config.js";
import express from "express";
import cors from "cors";
import { envConfig, corsOptions, LimiterOptions } from "./config/index.js";
import dbConnection from "./DB/db.connection.js";
import { globalErrorHandler } from "./Middlewares/index.js";
import * as controllers from "./Modules/index.js";
import {
  NotFoundException,
  redisClient,
  redisConnection,
} from "./Common/index.js";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

// Express app
const app = express();

//
app.set("trust proxy", 1);

// Port
const port = parseInt(envConfig.app.PORT || 3000);

// Database connection
dbConnection();

// redis connection
redisConnection();

//upload middle ware
app.use("/uploads", express.static("uploads"));

// cors middleware
app.use(cors(corsOptions), rateLimit(LimiterOptions));

// Json parser
app.use(express.json());

//Controllers
app.use("/auth", controllers.authController);
app.use("/message", controllers.messageController);
app.use("/user", controllers.userController);

// test api
app.get("/", (req, res) => {
  res.send("Sarahah App is running!");
});

app.use((req, res, next) => {
  throw new NotFoundException("This router is not found", { path: req.path });
});

// Global error handler
app.use(globalErrorHandler);

// Server start
app.listen(port, () => {
  (`Server is running on port `, port);
});
