const express = require("express");
const authRoutes = require("./routes/auth.routes.js");
const cors = require("cors");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("App is running");
});

module.exports = app;
