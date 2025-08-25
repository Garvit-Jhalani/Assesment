const router = require("express").Router();
const {
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeById,
  listEmployees,
} = require("../controllers/employeeController.js");
const { auth } = require("../middleware/auth.js");

//CRUD Operations

// 	- Create an employee
// 	- Update employee details
// 	- Delete an employee
// 	- Retrieve details of a specific employee
// 	- List employees with pagination
// 4. Create a login API that generates a token with a 1-hour expiration time and sends it to the frontend along with the employee details.
// 	Use any database, MySQL or MongoDB.
router.post("/", createEmployee);
router.get("/", listEmployees);
router.get("/:id", getEmployeeById);
router.put("/:id", updateEmployee);
router.delete("/:id", deleteEmployee);

module.exports = router;
