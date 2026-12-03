
const express = require("express");
const router = express.Router();
const Complaint = require("../models/Complaint");

// ========================================
// POST: Create a new complaint
// ========================================
router.post("/", async (req, res) => {
  try {
    const { title, description, category, location } = req.body;

    const newComplaint = new Complaint({
      title,
      description,
      category,
      location,
    });

    const savedComplaint = await newComplaint.save();

    res.status(201).json({
      message: "Complaint created successfully!",
      complaint: savedComplaint,
    });

  } catch (error) {
    res.status(400).json({
      message: "Failed to create complaint",
      error: error.message,
    });
  }
});


// ========================================
// GET: Retrieve all complaints
// ========================================
router.get("/", async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({
      createdAt: -1,
    });

    res.status(200).json(complaints);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch complaints",
      error: error.message,
    });
  }
});


// ========================================
// GET: Retrieve one complaint by ID
// ========================================
router.get("/:id", async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found",
      });
    }

    res.status(200).json(complaint);

  } catch (error) {
    res.status(400).json({
      message: "Invalid complaint ID",
      error: error.message,
    });
  }
});


// ========================================
// PATCH: Update complaint status
// ========================================
router.patch("/:id", async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "In Progress",
      "Resolved",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid complaint status",
      });
    }

    const updatedComplaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedComplaint) {
      return res.status(404).json({
        message: "Complaint not found",
      });
    }

    res.status(200).json({
      message: "Complaint updated successfully!",
      complaint: updatedComplaint,
    });

  } catch (error) {
    res.status(400).json({
      message: "Failed to update complaint",
      error: error.message,
    });
  }
});


// ========================================
// DELETE: Delete a complaint by ID
// ========================================
router.delete("/:id", async (req, res) => {
  try {
    const deletedComplaint = await Complaint.findByIdAndDelete(
      req.params.id
    );

    if (!deletedComplaint) {
      return res.status(404).json({
        message: "Complaint not found",
      });
    }

    res.status(200).json({
      message: "Complaint deleted successfully!",
      complaint: deletedComplaint,
    });

  } catch (error) {
    res.status(400).json({
      message: "Failed to delete complaint",
      error: error.message,
    });
  }
});


// Export router
module.exports = router;
