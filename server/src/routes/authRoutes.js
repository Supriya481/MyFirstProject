const express = require("express");
const { login, register } = require("../controllers/authController");
const validateRequest = require("../middleware/validateRequest");
const { loginRules, registrationRules } = require("../validators/authValidator");

const router = express.Router();

router.post("/register", registrationRules, validateRequest, register);
router.post("/login", loginRules, validateRequest, login);

module.exports = router;
