import "dotenv/config"
import cors from "cors";
import morgan from "morgan";
import logger from "@/logger/winston.logger";
import cookieParser from "cookie-parser";
import pool, { checkDatabaseConnection } from "./db/pool";
import express, { type Request, type Response } from "express";
import todoRoutes from "@/routes/app/todos/todos.route"
import avatarRoutes from "@/routes/app/avatar/avatar.route"
import bannerRoutes from "@/routes/app/banner/banner.route"
import urlRoutes from "@/routes/app/urls/urls.route"
import cookieRoutes from "@/routes/http-utils/cookies.routes"
import httpMethodsRouter from "@/routes/http-utils/httpmethods.routes"
import imagesRouter from "@/routes/http-utils/images.router"
import requestSpection from "@/routes/http-utils/requestinspection.routes"
import authRoutes from "@/routes/social/auth/auth.route"
import { apiReference } from "@scalar/express-api-reference";
import { generateOpenApiDocument } from "@/docs/openapi";


const app = express()
const PORT = process.env.PORT || 3001;

app.use(cors({
    origin : process.env.ORIGIN,
    credentials: true
}))

app.use(express.json())

app.use(cookieParser());

app.use(
  morgan(":method :url :status :res[content-length] - :response-time ms", {
    stream: { write: (message) => logger.http(message.trim()) },
  })
);
app.use(express.json({ limit: "10kb" })); 
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/todos", todoRoutes)
app.use("/api/v1/avatars", avatarRoutes)
app.use("/api/v1/banners", bannerRoutes)
app.use("/api/v1/urls", urlRoutes)
app.use("/api/v1/http-utiles/cookies", cookieRoutes)
app.use("/api/v1/http-utiles/http-methods", httpMethodsRouter)
app.use("/api/v1/http-utiles/images", imagesRouter)
app.use("/api/v1/http-utiles/requests", requestSpection)

app.use("/api/v1/social/auth", authRoutes)
app.get("/api/healthCheck", (_req: Request, res: Response) => {
    try {
        res.status(200).json({
        status: "ok",
        message: "Every thing is okey!",
        database : "Connected"
    })  
    } catch (error) {
        console.error("Database health check failed!", error);
        res.status(500).json({
            status: "error",
            database: "disconnected"
        })
    }
})

async function startServer() {
    try {
        await checkDatabaseConnection()

        app.listen(PORT, () => {
          console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Failed to Connect Database", error);
        process.exit(1)
    }
}


if (process.env.NODE_ENV !== "production") {
  const openApiDocument = generateOpenApiDocument();

  app.get("/openapi.json", (_req: Request, res: Response) => {
    res.json(openApiDocument);
  });

  app.use(
    "/reference",
    apiReference({
      theme: "default",
      content: openApiDocument, // on older package versions: spec: { content: openApiDocument }
    }),
  );
}

startServer();

