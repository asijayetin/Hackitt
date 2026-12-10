const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const teamRoutes = require("./routes/teamRoutes");
const participantRoutes = require("./routes/participantRoutes");
const teamChangeRequestRoutes = require("./routes/teamChangeRequestRoutes");
const hackathonRoutes = require("./routes/hackathonRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", function (req, res) {
    res.json({ message: "Hackitt API is working" });
});

app.use("/api/auth", authRoutes);
app.use("/api/participants", participantRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/team-change-requests", teamChangeRequestRoutes);
app.use("/api/hackathons", hackathonRoutes);

const repositoryRoot = path.resolve(__dirname, "../../..");
const ce1Root = path.join(repositoryRoot, "CE1");
const ce1Frontend = path.join(ce1Root, "Frontend");

// Keep the existing backend URL visually and functionally aligned with CE1.
// The React conversion remains in FE/ for the end-term frontend requirement.
app.use("/css", express.static(path.join(ce1Root, "css")));
app.use("/js", express.static(path.join(ce1Root, "js")));
app.use("/assets", express.static(path.join(ce1Root, "assets")));
app.use(express.static(ce1Frontend));
app.get("*", function (req, res, next) {
    if (req.path === "/api" || req.path.startsWith("/api/")) return next();
    res.sendFile(path.join(ce1Frontend, "index.html"), function (error) {
        if (error) next(error);
    });
});

app.use(function (err, req, res, next) {
    console.error(err.message);
    res.status(500).json({ message: "Server error" });
});

module.exports = app;
