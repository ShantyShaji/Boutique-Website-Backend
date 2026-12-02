
const prisma = require("../config/database");

// Save a generated outfit design
const saveDesign = async (req, res) => {
  try {
    const { title, description, imageUrl } = req.body;

    if (!title || !description || !imageUrl) {
      return res.status(400).json({
        success: false,
        message: "Title, description and image are required.",
      });
    }

    const design = await prisma.savedDesign.create({
      data: {
        userId: req.user.userId,
        title,
        description,
        imageUrl,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Design saved successfully.",
      design,
    });
  } catch (error) {
    console.error("Save design error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save design.",
    });
  }
};

// Get designs belonging to the logged-in customer
const getSavedDesigns = async (req, res) => {
  try {
    const designs = await prisma.savedDesign.findMany({
      where: {
        userId: req.user.userId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      total: designs.length,
      designs,
    });
  } catch (error) {
    console.error("Get saved designs error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch saved designs.",
    });
  }
};

// Delete a saved design belonging to the logged-in customer
const deleteSavedDesign = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await prisma.savedDesign.deleteMany({
      where: {
        id,
        userId: req.user.userId,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        success: false,
        message: "Saved design not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Design deleted successfully.",
    });
  } catch (error) {
    console.error("Delete saved design error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete design.",
    });
  }
};

module.exports = {
  saveDesign,
  getSavedDesigns,
  deleteSavedDesign,
};
