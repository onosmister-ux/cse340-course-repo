const express = require("express");
const router = express.Router();
const usersController = require("../controllers/usersController");
const { requireRole } = require("../middleware/auth");

// Only administrators can view registered users
router.get("/", requireRole("admin"), usersController.buildUsers);

module.exports = router;
