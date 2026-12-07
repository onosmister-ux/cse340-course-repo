const express = require("express");
const router = express.Router();
const projectsController = require("../controllers/projectsController");
const { requireRole, requireLogin } = require("../middleware/auth");
const { body } = require("express-validator");

const projectValidation = [
  body("project_title")
    .trim()
    .notEmpty().withMessage("Project title is required.")
    .bail()
    .isLength({ min: 3, max: 150 })
    .withMessage("Project title must be between 3 and 150 characters."),

  body("location")
    .trim()
    .notEmpty().withMessage("Project location is required."),

  body("date")
    .notEmpty().withMessage("Project date is required.")
    .bail()
    .isISO8601().withMessage("Enter a valid project date."),

  body("organization_id")
    .notEmpty().withMessage("Please select an organization.")
    .bail()
    .isInt({ min: 1 }).withMessage("Select a valid organization."),
];

router.get("/new-project", requireRole("admin"), projectsController.buildNewProject);
router.post("/new-project", requireRole("admin"), projectValidation, projectsController.createProject);

router.get("/edit-project/:id", requireRole("admin"), projectsController.buildEditProject);
router.post("/edit-project/:id", requireRole("admin"), projectValidation, projectsController.updateProject);

router.get("/", projectsController.buildProjects);

router.get("/:id/assign-categories", requireRole("admin"), projectsController.buildAssignCategories);
router.post("/:id/assign-categories", requireRole("admin"), projectsController.updateProjectCategories);

router.post("/:id/volunteer", requireLogin, projectsController.volunteerForProject);
router.post("/:id/remove-volunteer", requireLogin, projectsController.removeVolunteer);

router.get("/:id", projectsController.buildProjectById);

module.exports = router;

