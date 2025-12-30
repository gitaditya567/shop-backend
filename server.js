const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const User = require("./models/User");
const bcrypt = require("bcryptjs");

console.log("Starting dotenv config...");
dotenv.config();
console.log("Dotenv config done");

const app = express();
console.log("Express app created");

// Middleware
app.use(cors());
app.use(express.json());
console.log("Middleware set up");

// Routes
try {
  app.use("/api/auth", require("./routes/authRoutes"));
  console.log("Auth routes loaded");
  app.use("/api/products", require("./routes/productRoutes"));
  console.log("Product routes loaded");
} catch (error) {
  console.error("Error loading routes:", error);
}

// DB Connection
console.log("Connecting to MongoDB...", process.env.MONGO_URI);
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB Connected");
    const ensureAdmin = async () => {
      try {
        const exists = await User.findOne({ role: "admin" });
        if (!exists) {
          const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD || "admin123", 10);
          await User.create({
            name: process.env.ADMIN_NAME || "Administrator",
            email: process.env.ADMIN_EMAIL || "admin@shop.com",
            password: hashed,
            role: "admin"
          });
          console.log("Admin created");
        } else {
          console.log("Admin already exists");
        }
      } catch (err) {
        console.error("ensureAdmin error:", err);
      }
    };
    await ensureAdmin();
  })
  .catch(err => console.log("DB Error:", err));

// Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
