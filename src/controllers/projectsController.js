
const db = require("../models");
const { validationResult } = require("express-validator");

// Display all projects
const buildProjects = async (req, res, next) => {
  try {
    const projects = await db.projects.getAllProjects();

    res.render("projects", {
      title: "Projects",
      projects,
      messages: req.flash(),
    });
  } catch (error) {
    next(error);
  }
}

// Display one project and its categories
const buildProjectById = async (req, res, next) => {
  try {
    const projectId = Number(req.params.id);

    if (!Number.isInteger(projectId) || projectId < 1) {
      return res.status(404).render("404", {
        title: "Page Not Found",
      });
    }

    const project = await db.projects.getProjectById(projectId);

    if (!project) {
      return res.status(404).render("404", {
        title: "Page Not Found",
      });
    }

    const categories =
      await db.categories.getCategoriesByProjectId(projectId);

    let isVolunteer = false;

    if (req.session.user) {
      const volunteerProjects = await db.projects.getVolunteerProjects(
        req.session.user.user_id
      );

      isVolunteer = volunteerProjects.some(
        item => Number(item.project_id) === projectId
      );
    }

    res.render("project", {
      title: project.project_title,
      project,
      categories,
      isVolunteer,
    });
  } catch (error) {
    next(error);
  }
}

// Display new project form
const buildNewProject = async (req, res, next) => {
  try {
    const organizations = await db.organizations.getAllOrganizations();

    res.render("new-project", {
      title: "Create Project",
      organizations,
      project: {},
      errors: [],
    });
  } catch (error) {
    next(error);
  }
}

// Create project
const createProject = async (req, res, next) => {
  const errors = validationResult(req);

  try {
    const organizations = await db.organizations.getAllOrganizations();

    if (!errors.isEmpty()) {
      return res.status(400).render("new-project", {
        title: "Create Project",
        organizations,
        project: req.body,
        errors: errors.array(),
      });
    }

    await db.projects.addProject({
      project_title: req.body.project_title.trim(),
      location: req.body.location.trim(),
      date: req.body.date,
      organization_id: Number(req.body.organization_id),
    });

    req.flash("notice", "Project created successfully.");
    res.redirect("/projects");
  } catch (error) {
    next(error);
  }
}

// Display edit project form
const buildEditProject = async (req, res, next) => {
  try {
    const projectId = Number(req.params.id);
    const project = await db.projects.getProjectById(projectId);

    if (!project) {
      return res.status(404).render("404", {
        title: "Page Not Found",
      });
    }

    const organizations = await db.organizations.getAllOrganizations();

    project.date = String(project.date).substring(0, 10);

    res.render("edit-project", {
      title: "Edit Project",
      project,
      organizations,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
}

// Update project
const updateProject = async (req, res, next) => {
  const errors = validationResult(req);
  const projectId = Number(req.params.id);

  try {
    const organizations = await db.organizations.getAllOrganizations();

    if (!errors.isEmpty()) {
      const project = await db.projects.getProjectById(projectId);

      if (!project) {
        return res.status(404).render("404", {
          title: "Page Not Found",
        });
      }

      Object.assign(project, req.body);

      return res.status(400).render("edit-project", {
        title: "Edit Project",
        project,
        organizations,
        errors: errors.array(),
      });
    }

    await db.projects.updateProject({
      project_id: projectId,
      project_title: req.body.project_title.trim(),
      location: req.body.location.trim(),
      date: req.body.date,
      organization_id: Number(req.body.organization_id),
    });

    req.flash("notice", "Project updated successfully.");
    res.redirect("/projects");
  } catch (error) {
    next(error);
  }
}

// Display category assignment page
const buildAssignCategories = async (req, res, next) => {
  try {
    const projectId = Number(req.params.id);

    const project = await db.projects.getProjectById(projectId);

    if (!project) {
      return res.status(404).render("404", {
        title: "Page Not Found",
      });
    }

    const categories = await db.categories.getAllCategories();

    const assignedCategories =
      await db.categories.getCategoriesByProjectId(projectId);

    const assignedIds = assignedCategories.map(
      category => Number(category.category_id)
    );

    res.render("assign-categories", {
      title: "Assign Categories",
      project,
      categories,
      assignedIds,
    });
  } catch (error) {
    next(error);
  }
}

// Save category assignments
const updateProjectCategories = async (req, res, next) => {
  try {
    const projectId = Number(req.params.id);

    const project = await db.projects.getProjectById(projectId);

    if (!project) {
      return res.status(404).render("404", {
        title: "Page Not Found",
      });
    }

    let categoryIds = req.body.categories || [];

    if (!Array.isArray(categoryIds)) {
      categoryIds = [categoryIds];
    }

    categoryIds = categoryIds.map(Number);

    if (
      categoryIds.some(
        id => !Number.isInteger(id) || id < 1
      )
    ) {
      return res.status(400).send("Invalid category selection.");
    }

    await db.categories.assignCategoriesToProject(
      projectId,
      categoryIds
    );

    req.flash("notice", "Project categories updated successfully.");
    res.redirect(`/projects/${projectId}`);
  } catch (error) {
    next(error);
  }
}

// Register for a project
const volunteerForProject = async (req, res, next) => {
  try {
    const projectId = Number(req.params.id);
    const userId = req.session.user.user_id;

    const project = await db.projects.getProjectById(projectId);

    if (!project) {
      return res.status(404).render("404", {
        title: "Page Not Found",
      });
    }

    await db.projects.addVolunteer(projectId, userId);

    req.flash("notice", "You have successfully volunteered for this project.");
    res.redirect(`/projects/${projectId}`);
  } catch (error) {
    next(error);
  }
};

// Remove volunteer registration
const removeVolunteer = async (req, res, next) => {
  try {
    const projectId = Number(req.params.id);
    const userId = req.session.user.user_id;

    await db.projects.removeVolunteer(projectId, userId);

    req.flash("notice", "You are no longer volunteering for this project.");
    res.redirect(`/projects/${projectId}`);
  } catch (error) {
    next(error);
  }
};
module.exports = {
  buildProjects,
  buildProjectById,
  buildNewProject,
  createProject,
  buildEditProject,
  updateProject,
  buildAssignCategories,
  updateProjectCategories,
  volunteerForProject,
  removeVolunteer,
};

