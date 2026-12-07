const db = require("../models");
const bcrypt = require("bcryptjs");
const { validationResult } = require("express-validator");

// Display registration form
const buildRegister = (req, res) => {
  res.render("register", {
    title: "Create Account",
    errors: [],
  });
}

// Register a new user
const register = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render("register", {
      title: "Create Account",
      errors: errors.array(),
    });
  }

  try {
    const { first_name, last_name, email, password } = req.body;
    const password_hash = await bcrypt.hash(password, 12);

    await db.users.registerUser({
      first_name,
      last_name,
      email: email.toLowerCase(),
      password_hash,
    });

    req.flash("notice", "Registration successful. Please log in.");
    return res.redirect("/account/login");
  } catch (error) {
    if (error.code === "23505") {
      return res.status(400).render("register", {
        title: "Create Account",
        errors: [{ msg: "That email address is already registered." }],
      });
    }

    next(error);
  }
}

// Display login form
const buildLogin = (req, res) => {
  res.render("login", {
    title: "Login",
    errors: [],
  });
}

// Authenticate user
const login = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render("login", {
      title: "Login",
      errors: errors.array(),
    });
  }

  try {
    const { email, password } = req.body;
    const user = await db.users.getUserByEmail(email.toLowerCase());

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).render("login", {
        title: "Login",
        errors: [{ msg: "Invalid email or password." }],
      });
    }

    req.session.regenerate((error) => {
      if (error) return next(error);

      req.session.user = {
        user_id: user.user_id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        role: user.role,
      };

      req.session.save((saveError) => {
        if (saveError) return next(saveError);
        res.redirect("/dashboard");
      });
    });
  } catch (error) {
    next(error);
  }
}

// Log out user
const logout = (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);

    res.clearCookie("connect.sid");
    res.redirect("/");
  });
}

// Display protected dashboard
const buildDashboard = async (req, res, next) => {
  try {
    const volunteerProjects = await db.projects.getVolunteerProjects(
      req.session.user.user_id
    );

    res.render("dashboard", {
      title: "Dashboard",
      volunteerProjects,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  buildRegister,
  register,
  buildLogin,
  login,
  logout,
  buildDashboard,
};

