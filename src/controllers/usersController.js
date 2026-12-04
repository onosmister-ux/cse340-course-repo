const db = require("../models");

// Display all registered users
async function buildUsers(req, res, next) {
  try {
    const users = await db.users.getAllUsers();

    res.render("users", {
      title: "Registered Users",
      users,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  buildUsers,
};
