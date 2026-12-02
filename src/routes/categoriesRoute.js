const express = require("express");
const router = express.Router();
const categoriesController = require("../controllers/categoriesController");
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

router.get("/new-category", categoriesController.buildNewCategory);
router.post("/new-category", categoryValidation, categoriesController.createCategory);

router.get("/edit-category/:id", categoriesController.buildEditCategory);
router.post("/edit-category/:id", categoryValidation, categoriesController.updateCategory);

router.get("/", categoriesController.buildCategories);
router.get("/:id", categoriesController.buildCategoryById);

module.exports = router;
