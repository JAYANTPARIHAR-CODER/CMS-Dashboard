const router = require("express").Router();
const authenticate = require("../../middleware/auth");
const ctrl = require("./crm.controller");

router.use(authenticate);

// Companies
router.get("/companies", ctrl.getCompanies);
router.get("/companies/:id", ctrl.getCompanyById);
router.post("/companies", ctrl.createCompany);
router.put("/companies/:id", ctrl.updateCompany);
router.delete("/companies/:id", ctrl.deleteCompany);

// Contacts
router.get("/contacts", ctrl.getContacts);
router.get("/contacts/:id", ctrl.getContactById);
router.post("/contacts", ctrl.createContact);
router.put("/contacts/:id", ctrl.updateContact);
router.delete("/contacts/:id", ctrl.deleteContact);

// Pipeline Stages
router.get("/pipeline-stages", ctrl.getPipelineStages);

// Deals
router.get("/deals", ctrl.getDeals);
router.get("/deals/:id", ctrl.getDealById);
router.post("/deals", ctrl.createDeal);
router.put("/deals/:id", ctrl.updateDeal);
router.put("/deals/:id/stage", ctrl.updateDealStage);
router.delete("/deals/:id", ctrl.deleteDeal);

// Activities
router.get("/activities", ctrl.getActivities);
router.post("/activities", ctrl.createActivity);

module.exports = router;
