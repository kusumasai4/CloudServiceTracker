
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  addService,
  getServices,
  getServiceById,
  updateService,
  updateStatus,
  deleteService,
  getServiceHistory
} = require("../controllers/serviceController");

// All routes below require login
router.use(protect);

// Add service
router.post("/", addService);

// Get all services
router.get("/", getServices);

// Get individual service
router.get("/:id", getServiceById);

// Update service details
router.put("/:id", updateService);

// Update service status
router.patch("/:id/status", updateStatus);

// Delete service
router.delete("/:id", deleteService);

// Get service history
router.get("/:id/history", getServiceHistory);

module.exports = router;
