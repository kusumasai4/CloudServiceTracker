
const mongoose = require("mongoose");
const Service = require("../models/Service");
const ServiceHistory = require("../models/ServiceHistory");

// VALIDATION HELPERS

const validateServiceData = (name, url, environment) => {
  if (!name || !name.trim()) {
    return "Service name is required";
  }

  if (name.trim().length < 3) {
    return "Service name must contain at least 3 characters";
  }

  if (!url || !url.trim()) {
    return "Service URL is required";
  }

  try {
    const parsedUrl = new URL(url.trim());

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return "Only HTTP and HTTPS URLs are allowed";
    }
  } catch {
    return "Please enter a valid service URL";
  }

  const allowedEnvironments = [
    "Development",
    "Testing",
    "Production"
  ];

  if (
    environment &&
    !allowedEnvironments.includes(environment)
  ) {
    return "Invalid environment selected";
  }

  return null;
};

const validateServiceId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// ADD NEW SERVICE
exports.addService = async (req, res) => {
  try {
    const { name, url, environment, description } = req.body;

    const validationError = validateServiceData(
      name,
      url,
      environment
    );

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const service = await Service.create({
      name: name.trim(),
      url: url.trim(),
      environment: environment || "Development",
      description: description ? description.trim() : "",
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: "Service added successfully",
      service
    });

  } catch (error) {
    console.error("Add service error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to add service"
    });
  }
};

// GET ALL SERVICES
exports.getServices = async (req, res) => {
  try {
    const services = await Service.find({
      createdBy: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: services.length,
      services
    });

  } catch (error) {
    console.error("Get services error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch services"
    });
  }
};

// GET SINGLE SERVICE
exports.getServiceById = async (req, res) => {
  try {
    if (!validateServiceId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID"
      });
    }

    const service = await Service.findOne({
      _id: req.params.id,
      createdBy: req.user.id
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    res.status(200).json({
      success: true,
      service
    });

  } catch (error) {
    console.error("Get service error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch service"
    });
  }
};

// UPDATE SERVICE
exports.updateService = async (req, res) => {
  try {
    if (!validateServiceId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID"
      });
    }

    const { name, url, environment, description } = req.body;

    const validationError = validateServiceData(
      name,
      url,
      environment
    );

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const service = await Service.findOneAndUpdate(
      {
        _id: req.params.id,
        createdBy: req.user.id
      },
      {
        name: name.trim(),
        url: url.trim(),
        environment,
        description: description ? description.trim() : ""
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Service updated successfully",
      service
    });

  } catch (error) {
    console.error("Update service error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update service"
    });
  }
};

// UPDATE SERVICE STATUS
exports.updateStatus = async (req, res) => {
  try {
    if (!validateServiceId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID"
      });
    }

    const { status } = req.body;

    const allowedStatuses = [
      "Healthy",
      "Down",
      "Maintenance"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service status"
      });
    }

    const service = await Service.findOne({
      _id: req.params.id,
      createdBy: req.user.id
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    const oldStatus = service.status;

    if (oldStatus !== status) {
      service.status = status;
      await service.save();

      await ServiceHistory.create({
        service: service._id,
        oldStatus,
        newStatus: status,
        changedBy: req.user.id
      });
    }

    res.status(200).json({
      success: true,
      message: "Service status updated successfully",
      service
    });

  } catch (error) {
    console.error("Update status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update service status"
    });
  }
};

// DELETE SERVICE
exports.deleteService = async (req, res) => {
  try {
    if (!validateServiceId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID"
      });
    }

    const service = await Service.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user.id
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    await ServiceHistory.deleteMany({
      service: service._id
    });

    res.status(200).json({
      success: true,
      message: "Service deleted successfully"
    });

  } catch (error) {
    console.error("Delete service error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete service"
    });
  }
};

// GET SERVICE HISTORY
exports.getServiceHistory = async (req, res) => {
  try {
    if (!validateServiceId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID"
      });
    }

    const service = await Service.findOne({
      _id: req.params.id,
      createdBy: req.user.id
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    const history = await ServiceHistory.find({
      service: service._id
    })
      .populate("changedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      history
    });

  } catch (error) {
    console.error("Get service history error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch service history"
    });
  }
};
