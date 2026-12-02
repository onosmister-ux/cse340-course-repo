const db = require("../models");
const { validationResult } = require("express-validator");

// Display all organizations
async function buildOrganizations(req, res, next) {
  try {
    const organizations = await db.organizations.getAllOrganizations();

    res.render("organizations", {
      title: "Organizations",
      organizations,
      messages: req.flash(),
    });
  } catch (error) {
    next(error);
  }
}

// Display one organization and its projects
async function buildOrganizationById(req, res, next) {
  try {
    const organizationId = Number(req.params.id);
    const organization =
      await db.organizations.getOrganizationById(organizationId);

    if (!organization) {
      return res.status(404).render("404", {
        title: "Page Not Found",
      });
    }

    const projects =
      await db.organizations.getProjectsByOrganizationId(organizationId);

    res.render("organization", {
      title: organization.organization_name,
      organization,
      projects,
    });
  } catch (error) {
    next(error);
  }
}

// Display the new organization form
function buildNewOrganization(req, res) {
  res.render("new-organization", {
    title: "Create Organization",
    errors: [],
    organization: {},
  });
}

// Create an organization
async function createOrganization(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).render("new-organization", {
      title: "Create Organization",
      errors: errors.array(),
      organization: req.body,
    });
  }

  try {
    await db.organizations.addOrganization({
      organization_name: req.body.organization_name.trim(),
      description: req.body.description.trim(),
      contact_email: req.body.contact_email.trim(),
      logo: req.body.logo.trim(),
    });

    req.flash("notice", "Organization created successfully.");
    res.redirect("/organizations");
  } catch (error) {
    next(error);
  }
}

// Display the edit organization form
async function buildEditOrganization(req, res, next) {
  try {
    const organizationId = Number(req.params.id);
    const organization =
      await db.organizations.getOrganizationById(organizationId);

    if (!organization) {
      return res.status(404).render("404", {
        title: "Page Not Found",
      });
    }

    res.render("edit-organization", {
      title: "Edit Organization",
      organization,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
}

// Update an organization
async function updateOrganization(req, res, next) {
  const errors = validationResult(req);
  const organizationId = Number(req.params.id);

  if (!errors.isEmpty()) {
    try {
      const organization =
        await db.organizations.getOrganizationById(organizationId);

      if (!organization) {
        return res.status(404).render("404", {
          title: "Page Not Found",
        });
      }

      Object.assign(organization, req.body);

      return res.status(400).render("edit-organization", {
        title: "Edit Organization",
        organization,
        errors: errors.array(),
      });
    } catch (error) {
      return next(error);
    }
  }

  try {
    await db.organizations.updateOrganization({
      organization_id: organizationId,
      organization_name: req.body.organization_name.trim(),
      description: req.body.description.trim(),
      contact_email: req.body.contact_email.trim(),
      logo: req.body.logo.trim(),
    });

    req.flash("notice", "Organization updated successfully.");
    res.redirect("/organizations");
  } catch (error) {
    next(error);
  }
}

module.exports = {
  buildOrganizations,
  buildOrganizationById,
  buildNewOrganization,
  createOrganization,
  buildEditOrganization,
  updateOrganization,
};
