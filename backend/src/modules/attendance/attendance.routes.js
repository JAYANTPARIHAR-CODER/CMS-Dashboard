const router = require("express").Router();
const authenticate = require("../../middleware/auth");
const authorize = require("../../middleware/authorize");
const ctrl = require("./attendance.controller");

router.use(authenticate);

// Role-based attendance session logs
router.get(
  "/logs",
  authorize("supervisor", "admin", "hr", "employee"),
  ctrl.getLogs,
);

// Attendance aggregation summary and employee presence metrics
router.get(
  "/summary",
  authorize("supervisor", "admin", "hr", "employee"),
  ctrl.getSummary,
);

// CSV export for supervisor / HR / admin reporting
router.get(
  "/export",
  authorize("supervisor", "admin", "hr"),
  ctrl.exportCsv,
);

// Window close / tab leave session termination
router.post("/leave", ctrl.leaveSession);
router.post("/leave-beacon", ctrl.leaveSession);

module.exports = router;
