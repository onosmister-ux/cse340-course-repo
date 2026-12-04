function requireLogin(req, res, next) {
  if (!req.session.user) {
    req.flash("notice", "Please log in to access that page.");
    return res.redirect("/account/login");
  }

  next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.session.user) {
      req.flash("notice", "Please log in first.");
      return res.redirect("/account/login");
    }

    if (req.session.user.role !== role) {
      return res.status(403).render("403", {
        title: "Access Denied",
      });
    }

    next();
  };
}

module.exports = {
  requireLogin,
  requireRole,
};
