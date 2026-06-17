const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { errorHandler, notFound } = require("./middleware/errorMiddleware");

const authRoutes = require("./routes/authRoutes");
const electionRoutes = require("./routes/electionRoutes");
const voteRoutes = require("./routes/voteRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

app.use(helmet());
app.use(cors({
  origin: [process.env.CLIENT_URL, "http://localhost:5173", "https://rti-vote-connect-smoky.vercel.app"].filter(Boolean),
  credentials: true
}));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/elections", electionRoutes);
app.use("/api/votes", voteRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => {
  res.send("API is running...");
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
