const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const projects = require("./models/project");
const { experienceNodes, experienceHighlights } = require("./models/experience");

const app = express();

const MONGO_URL = "mongodb://127.0.0.1:27017/portfolio";

main()
  .then(() => console.log("connected to DB"))
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect(MONGO_URL);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (_req, res) => {
  res.render("home", {
    name: "Rutuja Gujar",
    role: "Full-stack developer building MERN apps and IoT projects.",
    projects,
    experienceNodes,
    experienceHighlights,
  });
});

app.listen(8080, () => {
  console.log("server is listening on port 8080");
});