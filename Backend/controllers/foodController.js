

import prisma from "../config/db.js";
import fs from "fs";
import path from "path";

// ✅ ADD FOOD
const addFood = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Image is required",
      });
    }

    const food = await prisma.food.create({
      data: {
        foodId: parseInt(req.body.id),
        name: req.body.name,
        img: req.file.filename, // ✅ LOCAL FILE NAME
        price: parseFloat(req.body.price),
        nutrition: {
          calories: parseInt(req.body.calories),
          protein: req.body.protein,
          carbs: req.body.carbs,
          fat: req.body.fat,
        },
        ingredients: JSON.parse(req.body.ingredients),
        section: req.body.section.toLowerCase(), // Prisma enum is lowercase
        category: req.body.category.toLowerCase(), // Prisma enum is lowercase
      },
    });

    res.json({
      success: true,
      message: "✅ Food added successfully",
      food,
    });
  } catch (error) {
    console.error("ADD FOOD ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Add food failed",
    });
  }
};

// ✅ LIST FOOD
const listFood = async (req, res) => {
  try {
    const foods = await prisma.food.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: foods });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch food" });
  }
};

// ✅ REMOVE FOOD
const removeFood = async (req, res) => {
  try {
    const { id } = req.body;

    const food = await prisma.food.findUnique({ where: { id } });
    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food not found",
      });
    }

    // ✅ DELETE IMAGE
    const imagePath = path.join("uploads", food.img);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    await prisma.food.delete({ where: { id } });

    res.json({
      success: true,
      message: "✅ Food deleted successfully",
    });
  } catch (error) {
    console.error("DELETE FOOD ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Delete failed",
    });
  }
};

export { addFood, listFood, removeFood };

