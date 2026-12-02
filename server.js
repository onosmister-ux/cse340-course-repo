
const express = require("express");
const path = require("path");
const session = require("express-session");
const flash = require("connect-flash");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Trust Render's proxy for secure cookies
app.set("trust proxy", 1);

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Parse form data
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static files
app.use(express.static(path.join(__dirname, "public")));

// Session configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET || "development-session-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 1000 * 60 * 60,
    },
  })
);

// Flash messages
app.use(flash());

// Home page
app.get("/", (req, res) => {
  res.render("home", { title: "Home" });
});

// Import routes
const organizationsRoute = require("./src/routes/organizationsRoute");
const projectsRoute = require("./src/routes/projectsRoute");
const categoriesRoute = require("./src/routes/categoriesRoute");

// Existing routes
app.use("/organizations", organizationsRoute);
app.use("/projects", projectsRoute);
app.use("/categories", categoriesRoute);

// Category create/edit routes at the required paths
app.use("/", categoriesRoute);

// Details pages
app.use("/organization", organizationsRoute);
app.use("/project", projectsRoute);
app.use("/category", categoriesRoute);

// 404 handler
app.use((req, res) => {
  res.status(404).render("404", { title: "Page Not Found" });
});

// 500 error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render("500", { title: "Server Error" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
