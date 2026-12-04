const express = require("express");
const router = express.Router();
const organizationsController = require("../controllers/organizationsController");
const { requireRole } = require("../middleware/auth");
const { body } = require("express-validator");

const organizationValidation = [
  body("organization_name")
    .trim()
    .notEmpty().withMessage("Organization name is required.")
    .bail()
    .isLength({ min: 3, max: 100 })
    .withMessage("Organization name must be between 3 and 100 characters."),

  body("description")
    .trim()
    .notEmpty().withMessage("Description is required."),

  body("contact_email")
    .trim()
    .notEmpty().withMessage("Contact email is required.")
    .bail()
    .isEmail().withMessage("Enter a valid email address."),

  body("logo")
    .trim()
    .notEmpty().withMessage("Logo URL is required.")
    .bail()
    .isURL().withMessage("Enter a valid logo URL."),
];

router.get("/new-organization", requireRole("admin"), organizationsController.buildNewOrganization);
router.post("/new-organization", requireRole("admin"), organizationValidation, organizationsController.createOrganization);

router.get("/edit-organization/:id", requireRole("admin"), organizationsController.buildEditOrganization);
router.post("/edit-organization/:id", requireRole("admin"), organizationValidation, organizationsController.updateOrganization);

router.get("/", organizationsController.buildOrganizations);
router.get("/:id", organizationsController.buildOrganizationById);

module.exports = router;
