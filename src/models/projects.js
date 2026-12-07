const pool = require("../database");

// Get the next five upcoming projects
const getAllProjects = async () => {
  try {
    const sql = `
      SELECT
        projects.project_id,
        projects.project_title,
        projects.location,
        projects.date,
        organizations.organization_id,
        organizations.organization_name
      FROM projects
      INNER JOIN organizations
        ON projects.organization_id = organizations.organization_id
      WHERE projects.date >= CURRENT_DATE
      ORDER BY projects.date ASC
      LIMIT 5;
    `;

    const result = await pool.query(sql);
    return result.rows;
  } catch (error) {
    console.error("Error getting upcoming projects:", error);
    throw error;
  }
}

// Get one project by ID
const getProjectById = async (projectId) => {
  try {
    const sql = `
      SELECT
        projects.project_id,
        projects.project_title,
        projects.location,
        projects.date,
        organizations.organization_id,
        organizations.organization_name
      FROM projects
      INNER JOIN organizations
        ON projects.organization_id = organizations.organization_id
      WHERE projects.project_id = $1;
    `;

    const result = await pool.query(sql, [projectId]);
    return result.rows[0];
  } catch (error) {
    console.error("Error getting project by ID:", error);
    throw error;
  }
}

// Create a project
const addProject = async (project) => {
  try {
    const sql = `
      INSERT INTO projects
        (project_title, location, date, organization_id)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;

    const values = [
      project.project_title,
      project.location,
      project.date,
      project.organization_id,
    ];

    const result = await pool.query(sql, values);
    return result.rows[0];
  } catch (error) {
    console.error("Error adding project:", error);
    throw error;
  }
}

// Update a project
const updateProject = async (project) => {
  try {
    const sql = `
      UPDATE projects
      SET
        project_title = $1,
        location = $2,
        date = $3,
        organization_id = $4
      WHERE project_id = $5
      RETURNING *;
    `;

    const values = [
      project.project_title,
      project.location,
      project.date,
      project.organization_id,
      project.project_id,
    ];

    const result = await pool.query(sql, values);
    return result.rows[0];
  } catch (error) {
    console.error("Error updating project:", error);
    throw error;
  }
}


// Add a user as a volunteer for a project
const addVolunteer = async (projectId, userId) => {
  try {
    const sql = `
      INSERT INTO project_volunteers (project_id, user_id)
      VALUES ($1, $2)
      ON CONFLICT (project_id, user_id) DO NOTHING;
    `;

    const result = await pool.query(sql, [projectId, userId]);
    return result.rowCount;
  } catch (error) {
    console.error("Error adding project volunteer:", error);
    throw error;
  }
};

// Remove a user from a project's volunteer list
const removeVolunteer = async (projectId, userId) => {
  try {
    const sql = `
      DELETE FROM project_volunteers
      WHERE project_id = $1 AND user_id = $2;
    `;

    const result = await pool.query(sql, [projectId, userId]);
    return result.rowCount;
  } catch (error) {
    console.error("Error removing project volunteer:", error);
    throw error;
  }
};

// Get all projects a user has volunteered for
const getVolunteerProjects = async (userId) => {
  try {
    const sql = `
      SELECT
        projects.project_id,
        projects.project_title,
        projects.location,
        projects.date,
        organizations.organization_name
      FROM project_volunteers
      INNER JOIN projects
        ON project_volunteers.project_id = projects.project_id
      INNER JOIN organizations
        ON projects.organization_id = organizations.organization_id
      WHERE project_volunteers.user_id = $1
      ORDER BY projects.date ASC;
    `;

    const result = await pool.query(sql, [userId]);
    return result.rows;
  } catch (error) {
    console.error("Error getting volunteer projects:", error);
    throw error;
  }
};
module.exports = {
  getAllProjects,
  getProjectById,
  addProject,
  updateProject,
  addVolunteer,
  removeVolunteer,
  getVolunteerProjects,
};




