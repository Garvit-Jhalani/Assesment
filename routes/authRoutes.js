const router = require("express").Router();
const { login } = require("../controllers/employeeController.js");

router.post("/login", login);

module.exports = router;
