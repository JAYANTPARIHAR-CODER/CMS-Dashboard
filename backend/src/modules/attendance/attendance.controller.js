const attendanceService = require("./attendance.service");
const { successResponse, errorResponse } = require("../../utils/apiResponse");

exports.getLogs = async (req, res) => {
  try {
    const result = await attendanceService.getAttendanceLogs({
      user: req.user,
      query: req.query,
    });
    return successResponse(res, result, "Attendance logs retrieved successfully");
  } catch (err) {
    console.error("attendance.controller.getLogs error:", err);
    return errorResponse(
      res,
      err.message || "Failed to fetch attendance logs",
      err.status || 500,
    );
  }
};

exports.getSummary = async (req, res) => {
  try {
    const result = await attendanceService.getAttendanceSummary({
      user: req.user,
      query: req.query,
    });
    return successResponse(
      res,
      result,
      "Attendance summary retrieved successfully",
    );
  } catch (err) {
    console.error("attendance.controller.getSummary error:", err);
    return errorResponse(
      res,
      err.message || "Failed to fetch attendance summary",
      err.status || 500,
    );
  }
};

exports.exportCsv = async (req, res) => {
  try {
    const csvData = await attendanceService.exportAttendanceCsv({
      user: req.user,
      query: req.query,
    });
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="attendance_${new Date().toISOString().slice(0, 10)}.csv"`,
    );
    return res.status(200).send(csvData);
  } catch (err) {
    console.error("attendance.controller.exportCsv error:", err);
    return errorResponse(
      res,
      err.message || "Failed to export attendance CSV",
      err.status || 500,
    );
  }
};

exports.leaveSession = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (userId) {
      try {
        const { getIO } = require("../../socket");
        const {
          scheduleSessionClose,
        } = require("../../socket/handlers/presence.handler");
        const io = getIO();
        if (io && scheduleSessionClose) {
          scheduleSessionClose(io, userId);
        } else {
          const { isUserOnline } = require("../../socket/store/onlineUsers");
          if (!isUserOnline(userId)) {
            await attendanceService.closeUserActiveSessions(userId);
          }
        }
      } catch {
        const { isUserOnline } = require("../../socket/store/onlineUsers");
        if (!isUserOnline(userId)) {
          await attendanceService.closeUserActiveSessions(userId);
        }
      }
    }
    return successResponse(res, null, "Attendance leave signal recorded");
  } catch (err) {
    console.error("attendance.controller.leaveSession error:", err);
    return errorResponse(res, err.message || "Failed to process leave signal", 500);
  }
};
