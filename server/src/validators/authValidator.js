const { body } = require("express-validator");

const registrationRules = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email is required")
    .normalizeEmail(),
  body("password")
    .isString()
    .withMessage("Password must be a string")
    .bail()
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be between 8 and 128 characters")
    .bail()
    .custom((password) => Buffer.byteLength(password, "utf8") <= 72)
    .withMessage("Password cannot exceed 72 UTF-8 bytes"),
];

const loginRules = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email is required")
    .normalizeEmail(),
  body("password")
    .isString()
    .withMessage("Password must be a string")
    .bail()
    .notEmpty()
    .withMessage("Password is required")
    .bail()
    .custom((password) => Buffer.byteLength(password, "utf8") <= 72)
    .withMessage("Password cannot exceed 72 UTF-8 bytes"),
];

module.exports = { registrationRules, loginRules };
