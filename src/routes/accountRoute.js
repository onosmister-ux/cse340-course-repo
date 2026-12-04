const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { body } = require("express-validator");

// Registration validation
const registrationValidation = [
  body("first_name")
    .trim()
    .notEmpty().withMessage("First name is required."),

  body("last_name")
    .trim()
    .notEmpty().withMessage("Last name is required."),

  body("email")
    .trim()
    .isEmail().withMessage("Enter a valid email address."),

  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long."),
];

// Login validation
const loginValidation = [
  body("email")
    .trim()
    .isEmail().withMessage("Enter a valid email address."),

  body("password")
    .notEmpty().withMessage("Password is required."),
];

// Registration
router.get("/register", authController.buildRegister);
router.post("/register", registrationValidation, authController.register);

// Login
router.get("/login", authController.buildLogin);
router.post("/login", loginValidation, authController.login);

// Logout
router.post("/logout", authController.logout);

module.exports = router;
