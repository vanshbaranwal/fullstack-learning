import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import db from "./utils/db.js";
// import all routes
import userRoutes from "./routes/user.routes.js";
import cookieParser from "cookie-parser";

dotenv.config();

const app = express()

app.use(cors({
  origin: process.env.BASE_URL,
  credentials: true,
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cookieParser());

const port = process.env.port || 4000

app.get('/', (req, res) => {
  res.send('hello world!')
})

app.get("/vansh", (req, res) => {
    res.send("vanshbaranwal this is changing!")
})

// connect to db
db();

// user routes

app.use("/api/v1/users", userRoutes);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
