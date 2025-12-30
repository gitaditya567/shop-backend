const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const multer = require("multer");
const { uploadProducts, searchProduct } = require("../controllers/productController");

const router = express.Router();

// Memory storage is standard for Vercel/Serverless and simple uploads
const upload = multer({ storage: multer.memoryStorage() });

// POST /api/products/upload
router.post("/upload", protect, upload.single("file"), uploadProducts);

// GET /api/products/search/:productNo
router.get("/search/:productNo", protect, searchProduct);

module.exports = router;
