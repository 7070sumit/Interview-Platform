import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: true, // Allows all origins
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true}));
app.use(express.static("public"));
app.use(cookieParser());


import internalRouter from "./routes/internal.routes.js"
import clientRouter from "./routes/client.routes.js"
import emailRouter from "./routes/email.rotes.js"
import interviewerRouter from "./routes/interviewer.routes.js"

app.get("/", (req, res) => {
  res.send("<h1>Hello from InterviewPlatform</h1>");
});



app.use("/api/v1/internal",internalRouter)
app.use("/api/v1/client",clientRouter)
app.use("/api/v1/email",emailRouter)
app.use("/api/v1/interviewer",interviewerRouter)

export { app };
