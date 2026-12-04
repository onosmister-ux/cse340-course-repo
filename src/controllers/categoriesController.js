
const db = require("../models");
const { validationResult } = require("express-validator");

// Display all categories
const buildCategories = async (req, res, next) => {
  try {
    const categories = await db.categories.getAllCategories();

    res.render("categories", {
      title: "Categories",
      categories,
      messages: req.flash(),
    });
  } catch (error) {
    next(error);
  }
}

// Display one category and its projects
const buildCategoryById = async (req, res, next) => {
  try {
    const categoryId = Number(req.params.id);
    const category = await db.categories.getCategoryById(categoryId);

    if (!category) {
      return res.status(404).render("404", {
        title: "Page Not Found",
      });
    }

    const projects =
      await db.categories.getProjectsByCategoryId(categoryId);

    res.render("category", {
      title: category.category_name,
      category,
      projects,
    });
  } catch (error) {
    next(error);
  }
}

// Display new category form
const buildNewCategory = (req, res) => {
  res.render("new-category", {
    title: "New Category",
    errors: [],
  });
}

// Process new category form
const createCategory = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render("new-category", {
      title: "New Category",
      errors: errors.array(),
      category_name: req.body.category_name,
    });
  }

  try {
    await db.categories.addCategory(req.body.category_name.trim());

    req.flash("notice", "Category created successfully.");
    res.redirect("/categories");
  } catch (error) {
    next(error);
  }
}

// Display edit category form
const buildEditCategory = async (req, res, next) => {
  try {
    const categoryId = Number(req.params.id);
    const category = await db.categories.getCategoryById(categoryId);

    if (!category) {
      return res.status(404).render("404", {
        title: "Page Not Found",
      });
    }

    res.render("edit-category", {
      title: "Edit Category",
      category,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
}

// Process category update
const updateCategory = async (req, res, next) => {
  const errors = validationResult(req);
  const categoryId = Number(req.params.id);

  if (!errors.isEmpty()) {
    try {
      const category = await db.categories.getCategoryById(categoryId);

      if (!category) {
        return res.status(404).render("404", {
          title: "Page Not Found",
        });
      }

      category.category_name = req.body.category_name;

      return res.status(400).render("edit-category", {
        title: "Edit Category",
        category,
        errors: errors.array(),
      });
    } catch (error) {
      return next(error);
    }
  }

  try {
    await db.categories.updateCategory(
      categoryId,
      req.body.category_name.trim()
    );

    req.flash("notice", "Category updated successfully.");
    res.redirect("/categories");
  } catch (error) {
    next(error);
  }
}

module.exports = {
  buildCategories,
  buildCategoryById,
  buildNewCategory,
  createCategory,
  buildEditCategory,
  updateCategory,
};
