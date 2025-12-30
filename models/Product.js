const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  productNo: {
    type: String,
    unique: true,
    required: true,
  },
  description: {
    type: String, // Maps to 'Part Discription'
    required: true,
  },
  brand: {
    type: String, // Maps to 'Brand'
    default: "",
  },
  currency: {
    type: String, // Maps to 'Currency'
    default: "USD",
  },
  priceINR: Number,
  priceUSD: Number,
  quantity: {
    type: Number,
    default: 0
  },
});

module.exports = mongoose.model("Product", productSchema);
