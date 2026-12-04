const pool = require("../database");

// Get all organizations
const getAllOrganizations = async () => {
  try {
    const sql = `
      SELECT
        organization_id,
        organization_name,
        description,
        contact_email,
        logo
      FROM organizations
      ORDER BY organization_name;
    `;
    const result = await pool.query(sql);
    return result.rows;
  } catch (error) {
    console.error("Error getting organizations:", error);
    throw error;
  }
}

// Get one organization by ID
const getOrganizationById = async (organizationId) => {
  try {
    const sql = `
      SELECT
        organization_id,
        organization_name,
        description,
        contact_email,
        logo
      FROM organizations
      WHERE organization_id = $1;
    `;
    const result = await pool.query(sql, [organizationId]);
    return result.rows[0];
  } catch (error) {
    console.error("Error getting organization by ID:", error);
    throw error;
  }
}

// Add a new organization
const addOrganization = async (organization) => {
  try {
    const sql = `
      INSERT INTO organizations
        (organization_name, description, contact_email, logo)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;

    const values = [
      organization.organization_name,
      organization.description,
      organization.contact_email,
      organization.logo,
    ];

    const result = await pool.query(sql, values);
    return result.rows[0];
  } catch (error) {
    console.error("Error adding organization:", error);
    throw error;
  }
}

// Update an existing organization
const updateOrganization = async (organization) => {
  try {
    const sql = `
      UPDATE organizations
      SET
        organization_name = $1,
        description = $2,
        contact_email = $3,
        logo = $4
      WHERE organization_id = $5
      RETURNING *;
    `;

    const values = [
      organization.organization_name,
      organization.description,
      organization.contact_email,
      organization.logo,
      organization.organization_id,
    ];

    const result = await pool.query(sql, values);
    return result.rows[0];
  } catch (error) {
    console.error("Error updating organization:", error);
    throw error;
  }
}

// Get all projects belonging to an organization
const getProjectsByOrganizationId = async (organizationId) => {
  try {
    const sql = `
      SELECT
        project_id,
        project_title,
        location,
        date
      FROM projects
      WHERE organization_id = $1
      ORDER BY date;
    `;
    const result = await pool.query(sql, [organizationId]);
    return result.rows;
  } catch (error) {
    console.error("Error getting organization projects:", error);
    throw error;
  }
}

module.exports = {
  getAllOrganizations,
  getOrganizationById,
  addOrganization,
  updateOrganization,
  getProjectsByOrganizationId,
};
