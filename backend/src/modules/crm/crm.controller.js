const crmService = require("./crm.service");
const { successResponse, errorResponse } = require("../../utils/apiResponse");

// =====================================================
// COMPANIES
// =====================================================

exports.getCompanies = async (req, res) => {
  try {
    const { search, ownerId } = req.query;
    const data = await crmService.getCompanies({ search, ownerId });
    successResponse(res, data, "Companies retrieved successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to fetch companies", err.status || 500);
  }
};

exports.getCompanyById = async (req, res) => {
  try {
    const data = await crmService.getCompanyById(req.params.id);
    successResponse(res, data, "Company retrieved successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to fetch company", err.status || 500);
  }
};

exports.createCompany = async (req, res) => {
  try {
    const data = await crmService.createCompany(req.body, req.user?.id);
    successResponse(res, data, "Company created successfully", 201);
  } catch (err) {
    errorResponse(res, err.message || "Failed to create company", err.status || 500);
  }
};

exports.updateCompany = async (req, res) => {
  try {
    const data = await crmService.updateCompany(req.params.id, req.body);
    successResponse(res, data, "Company updated successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to update company", err.status || 500);
  }
};

exports.deleteCompany = async (req, res) => {
  try {
    await crmService.deleteCompany(req.params.id);
    successResponse(res, { id: req.params.id }, "Company deleted successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to delete company", err.status || 500);
  }
};

// =====================================================
// CONTACTS
// =====================================================

exports.getContacts = async (req, res) => {
  try {
    const { companyId, search } = req.query;
    const data = await crmService.getContacts({ companyId, search });
    successResponse(res, data, "Contacts retrieved successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to fetch contacts", err.status || 500);
  }
};

exports.getContactById = async (req, res) => {
  try {
    const data = await crmService.getContactById(req.params.id);
    successResponse(res, data, "Contact retrieved successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to fetch contact", err.status || 500);
  }
};

exports.createContact = async (req, res) => {
  try {
    const data = await crmService.createContact(req.body);
    successResponse(res, data, "Contact created successfully", 201);
  } catch (err) {
    errorResponse(res, err.message || "Failed to create contact", err.status || 500);
  }
};

exports.updateContact = async (req, res) => {
  try {
    const data = await crmService.updateContact(req.params.id, req.body);
    successResponse(res, data, "Contact updated successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to update contact", err.status || 500);
  }
};

exports.deleteContact = async (req, res) => {
  try {
    await crmService.deleteContact(req.params.id);
    successResponse(res, { id: req.params.id }, "Contact deleted successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to delete contact", err.status || 500);
  }
};

// =====================================================
// PIPELINES & DEALS
// =====================================================

exports.getPipelineStages = async (req, res) => {
  try {
    const data = await crmService.getPipelineStages();
    successResponse(res, data, "Pipeline stages retrieved successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to fetch stages", err.status || 500);
  }
};

exports.getDeals = async (req, res) => {
  try {
    const { stageId, companyId, search } = req.query;
    const data = await crmService.getDeals({ stageId, companyId, search });
    successResponse(res, data, "Deals retrieved successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to fetch deals", err.status || 500);
  }
};

exports.getDealById = async (req, res) => {
  try {
    const data = await crmService.getDealById(req.params.id);
    successResponse(res, data, "Deal retrieved successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to fetch deal", err.status || 500);
  }
};

exports.createDeal = async (req, res) => {
  try {
    const data = await crmService.createDeal(req.body, req.user?.id);
    successResponse(res, data, "Deal created successfully", 201);
  } catch (err) {
    errorResponse(res, err.message || "Failed to create deal", err.status || 500);
  }
};

exports.updateDeal = async (req, res) => {
  try {
    const data = await crmService.updateDeal(req.params.id, req.body);
    successResponse(res, data, "Deal updated successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to update deal", err.status || 500);
  }
};

exports.updateDealStage = async (req, res) => {
  try {
    const { stageId } = req.body;
    if (!stageId) {
      return errorResponse(res, "stageId is required", 400);
    }
    const data = await crmService.updateDealStage(req.params.id, stageId, req.user?.id);
    successResponse(res, data, "Deal stage updated successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to update deal stage", err.status || 500);
  }
};

exports.deleteDeal = async (req, res) => {
  try {
    await crmService.deleteDeal(req.params.id);
    successResponse(res, { id: req.params.id }, "Deal deleted successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to delete deal", err.status || 500);
  }
};

// =====================================================
// ACTIVITIES
// =====================================================

exports.getActivities = async (req, res) => {
  try {
    const { dealId, companyId, contactId, taskId, projectId, limit } = req.query;
    const data = await crmService.getActivities({
      dealId,
      companyId,
      contactId,
      taskId,
      projectId,
      limit,
    });
    successResponse(res, data, "Activities retrieved successfully");
  } catch (err) {
    errorResponse(res, err.message || "Failed to fetch activities", err.status || 500);
  }
};

exports.createActivity = async (req, res) => {
  try {
    const { type, content, dealId, companyId, contactId, taskId, projectId } = req.body;
    const data = await crmService.createActivity({
      userId: req.user?.id,
      type,
      content,
      dealId,
      companyId,
      contactId,
      taskId,
      projectId,
    });
    successResponse(res, data, "Activity created successfully", 201);
  } catch (err) {
    errorResponse(res, err.message || "Failed to create activity", err.status || 500);
  }
};
