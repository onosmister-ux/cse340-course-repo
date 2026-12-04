const pool = require("../database");

// Get all registered users
const getAllUsers = async () => {
  try {
    const sql = `
      SELECT
        user_id,
        first_name,
        last_name,
        email,
        role
      FROM users
      ORDER BY last_name, first_name;
    `;

    const result = await pool.query(sql);
    return result.rows;
  } catch (error) {
    console.error("Error getting users:", error);
    throw error;
  }
}

// Get one user by email
const getUserByEmail = async (email) => {
  try {
    const sql = `
      SELECT
        user_id,
        first_name,
        last_name,
        email,
        password_hash,
        role
      FROM users
      WHERE email = $1;
    `;

    const result = await pool.query(sql, [email]);
    return result.rows[0];
  } catch (error) {
    console.error("Error getting user by email:", error);
    throw error;
  }
}

// Get one user by ID
const getUserById = async (userId) => {
  try {
    const sql = `
      SELECT
        user_id,
        first_name,
        last_name,
        email,
        role
      FROM users
      WHERE user_id = $1;
    `;

    const result = await pool.query(sql, [userId]);
    return result.rows[0];
  } catch (error) {
    console.error("Error getting user by ID:", error);
    throw error;
  }
}

// Register a new user
const registerUser = async (user) => {
  try {
    const sql = `
      INSERT INTO users
        (first_name, last_name, email, password_hash)
      VALUES ($1, $2, $3, $4)
      RETURNING user_id, first_name, last_name, email, role;
    `;

    const values = [
      user.first_name,
      user.last_name,
      user.email,
      user.password_hash,
    ];

    const result = await pool.query(sql, values);
    return result.rows[0];
  } catch (error) {
    console.error("Error registering user:", error);
    throw error;
  }
}

module.exports = {
  getAllUsers,
  getUserByEmail,
  getUserById,
  registerUser,
};
