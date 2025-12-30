const XLSX = require("xlsx");
const Product = require("../models/Product");

/* ========= UPLOAD EXCEL ========= */
exports.uploadProducts = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    let workbook;
    if (req.file.buffer) {
      workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    } else if (req.file.path) {
      workbook = XLSX.readFile(req.file.path);
    } else {
      return res.status(400).json({ message: "File data missing" });
    }

    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet);

    const errors = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];

      // DEBUG LOGGING
      if (i === 0) {
        console.log("DEBUG: First Row Keys:", Object.keys(row));
        console.log("DEBUG: First Row Data:", row);
      }

      const pNo = String(row.productNo || row["Code"] || row["Material Code"] || row["Part No"] || "");

      // Validation: If productNo is missing, it's a critical error for this row
      if (!pNo || pNo === "undefined") {
        const availableKeys = Object.keys(row).join(", ");
        errors.push({
          row: i + 2,
          error: `Missing Code/ProductNo. Found columns: [${availableKeys}]`
        });
        continue; // Skip this row
      }

      try {
        await Product.create({
          productNo: pNo,
          description: row.description || row["Part Discription"] || row["Part Description"] || "",
          brand: row.brand || row["Brand"] || "",
          currency: row.currency || row["Currency"] || "USD",
          priceINR: Number(row.priceINR || row["Amount(INR)"] || row["Amount (INR)"] || row["INR"] || 0),
          priceUSD: Number(row.priceUSD || row["Amount(USD)"] || row["Amount (USD)"] || row["USD"] || 0),
          quantity: Number(row.quantity || 0),
        });
      } catch (err) {
        errors.push({
          row: i + 2,
          error: err.message,
        });
      }
    }

    const totalCount = await Product.countDocuments();
    console.log(`DEBUG: Upload finished. Total products in DB: ${totalCount}`);

    res.json({ message: "Upload completed", errors, totalCount });
  } catch (err) {
    console.error("Upload Error:", err);
    res.status(500).json({ message: "Upload failed" });
  }
};

exports.searchProduct = async (req, res) => {
  try {
    const query = (req.params.productNo || "").trim();
    if (!query) {
      return res.status(400).json({ message: "Search query required" });
    }

    console.log(`DEBUG: Searching for '${query}'`);

    // Escape special regex characters to ensure codes like "A+B" works
    const escapeRegex = (text) => text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
    const regex = new RegExp(escapeRegex(query), "i");

    const products = await Product.find({
      $or: [
        { productNo: regex },
        { description: regex },
        { brand: regex }
      ]
    });

    if (!products || products.length === 0) {
      return res.status(404).json({ message: "No products found" });
    }

    res.json(products);
  } catch (err) {
    console.error("Search Error:", err);
    res.status(500).json({ message: "Search failed" });
  }
};
