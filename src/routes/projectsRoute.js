const express = require("express");
const router = express.Router();
const projectsController = require("../controllers/projectsController");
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

router.get("/new-project", projectsController.buildNewProject);
router.post("/new-project", projectValidation, projectsController.createProject);

router.get("/edit-project/:id", projectsController.buildEditProject);
router.post("/edit-project/:id", projectValidation, projectsController.updateProject);


router.get("/", projectsController.buildProjects);

router.get("/:id/assign-categories", projectsController.buildAssignCategories);
router.post("/:id/assign-categories", projectsController.updateProjectCategories);

router.get("/:id", projectsController.buildProjectById);

module.exports = router;

