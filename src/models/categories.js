
const pool = require("../database");

// Get all categories
const getAllCategories = async () => {
  try {
    const sql = `
      SELECT category_id, category_name
      FROM categories
      ORDER BY category_name;
    `;

    const result = await pool.query(sql);
    return result.rows;
  } catch (error) {
    console.error("Error getting categories:", error);
    throw error;
  }
}

// Get one category by ID
const getCategoryById = async (categoryId) => {
  try {
    const sql = `
      SELECT category_id, category_name
      FROM categories
      WHERE category_id = $1;
    `;

    const result = await pool.query(sql, [categoryId]);
    return result.rows[0];
  } catch (error) {
    console.error("Error getting category by ID:", error);
    throw error;
  }
}

// Add a new category
const addCategory = async (categoryName) => {
  try {
    const sql = `
      INSERT INTO categories (category_name)
      VALUES ($1)
      RETURNING *;
    `;

    const result = await pool.query(sql, [categoryName]);
    return result.rows[0];
  } catch (error) {
    console.error("Error adding category:", error);
    throw error;
  }
}

// Update an existing category
const updateCategory = async (categoryId, categoryName) => {
  try {
    const sql = `
      UPDATE categories
      SET category_name = $1
      WHERE category_id = $2
      RETURNING *;
    `;

    const result = await pool.query(sql, [categoryName, categoryId]);
    return result.rows[0];
  } catch (error) {
    console.error("Error updating category:", error);
    throw error;
  }
}

// Get all projects belonging to a category
const getProjectsByCategoryId = async (categoryId) => {
  try {
    const sql = `
      SELECT
        projects.project_id,
        projects.project_title,
        projects.location,
        projects.date
      FROM projects
      INNER JOIN project_categories
        ON projects.project_id = project_categories.project_id
      WHERE project_categories.category_id = $1
      ORDER BY projects.date;
    `;

    const result = await pool.query(sql, [categoryId]);
    return result.rows;
  } catch (error) {
    console.error("Error getting projects by category:", error);
    throw error;
  }
}

// Get all categories belonging to a project
const getCategoriesByProjectId = async (projectId) => {
  try {
    const sql = `
      SELECT
        categories.category_id,
        categories.category_name
      FROM categories
      INNER JOIN project_categories
        ON categories.category_id = project_categories.category_id
      WHERE project_categories.project_id = $1
      ORDER BY categories.category_name;
    `;

    const result = await pool.query(sql, [projectId]);
    return result.rows;
  } catch (error) {
    console.error("Error getting categories by project:", error);
    throw error;
  }
}

// Assign categories to a project
const assignCategoriesToProject = async (projectId, categoryIds) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Remove existing category assignments
    await client.query(
      `DELETE FROM project_categories
       WHERE project_id = $1;`,
      [projectId]
    );

    // Insert selected categories
    for (const categoryId of categoryIds) {
      await client.query(
        `INSERT INTO project_categories
         (project_id, category_id)
         VALUES ($1, $2);`,
        [projectId, categoryId]
      );
    }

    await client.query("COMMIT");

    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error assigning categories:", error);
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  getAllCategories,
  getCategoryById,
  addCategory,
  updateCategory,
  getProjectsByCategoryId,
  getCategoriesByProjectId,
  assignCategoriesToProject,
};
