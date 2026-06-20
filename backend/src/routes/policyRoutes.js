const express = require("express");
const router = express.Router();
const { getPolicies, updatePolicy } = require("../controllers/policyController");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/", protect, adminOnly, getPolicies);
router.patch("/:category", protect, adminOnly, updatePolicy);

module.exports = router;
