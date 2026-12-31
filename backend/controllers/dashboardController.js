
const Service = require("../models/Service");

exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const totalServices = await Service.countDocuments({
      createdBy: userId
    });

    const healthyServices = await Service.countDocuments({
      createdBy: userId,
      status: "Healthy"
    });

    const downServices = await Service.countDocuments({
      createdBy: userId,
      status: "Down"
    });

    const maintenanceServices = await Service.countDocuments({
      createdBy: userId,
      status: "Maintenance"
    });

    res.status(200).json({
      success: true,
      stats: {
        totalServices,
        healthyServices,
        downServices,
        maintenanceServices
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics",
      error: error.message
    });
  }
};
