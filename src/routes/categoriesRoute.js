const express = require("express");
const router = express.Router();
const categoriesController = require("../controllers/categoriesController");
const { requireRole } = require("../middleware/auth");
const { body } = require("express-validator");

const categoryValidation = [
  body("category_name")
    .trim()
    .notEmpty()
    .withMessage("Category name is required.")
    .bail()
    .isLength({ min: 3, max: 100 })
    .withMessage("Category name must be between 3 and 100 characters."),
];

router.get("/new-category", requireRole("admin"), categoriesController.buildNewCategory);
router.post("/new-category", requireRole("admin"), categoryValidation, categoriesController.createCategory);

router.get("/edit-category/:id", requireRole("admin"), categoriesController.buildEditCategory);
router.post("/edit-category/:id", requireRole("admin"), categoryValidation, categoriesController.updateCategory);

router.get("/", categoriesController.buildCategories);
router.get("/:id", categoriesController.buildCategoryById);

module.exports = router;
