const Employee = require("../models/employee");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

//id, name, email, phone, salary, password, date

//Created New Employee
exports.createEmployee = async (req, res) => {
  try {
    console.log("First Step");
    const { employeeId, name, email, phone, salary, password, date } = req.body;
    const exists = await Employee.findOne({ $or: [{ email }, { employeeId }] });

    if (exists) {
      return res
        .status(400)
        .json({ message: "Employee with given email or ID already exists" });
    }

    console.log("Second Step");

    const hashed = await bcrypt.hash(password, 10);
    const employee = new Employee({
      employeeId,
      name,
      email,
      phone,
      salary,
      password: hashed,
      date,
    });
    await employee.save();

    const obj = employee.toObject();
    delete obj.password;
    console.log("Created Employee:", obj);
    res.status(201).json(obj);
  } catch (error) {
    console.log("Error:", error.message);
    res.send(500).json({ message: error.message });
  }
};

//Updated new Employee
exports.updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const update = { ...req.body };
    if (update.password) {
      update.password = await bcrypt.hash(update.password, 10);
    }
    const employee = await Employee.findOneAndUpdate(
      {
        $or: [{ employeeId: id }, { _id: id }],
      },
      update,
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }
    const obj = employee.toObject();
    delete obj.password;
    res.json(obj);
  } catch (error) {
    res.send(500).json({ message: error.message });
  }
};

//Deleted Employee
exports.deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Employee.findOneAndDelete({
      $or: [{ employeeId: id }, { _id: id }],
    });
    if (!deleted) {
      return res.status(404).json({ message: "Employee not found" });
    }
    res.json({ message: "Employee deleted successfully" });
  } catch (error) {
    res.send(500).json({ message: error.message });
  }
};

//Get specific employee
exports.getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findOne({
      $or: [{ employeeId: id }, { _id: id }],
    }).select("-password");

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }
    res.json(employee);
  } catch (error) {
    res.send(500).json({ message: error.message });
  }
};

//Listing employees with pagination
exports.listEmployees = async (req, res) => {
  try {
    const page = parseInt(req.query.page || "1", 10);
    const limit = parseInt(req.query.limit || "10", 10);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Employee.find()
        .select("-password")
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Employee.countDocuments(),
    ]);

    res.json({
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      items,
    });
  } catch (error) {
    res.send(500).json({ message: error.message });
  }
};

//Login API returning token(1hr)
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const employee = await Employee.findOne({ email });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const ok = await bcrypt.compare(password, employee.password);
    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        sub: employee._id,
        employeeID: employee.employeeId,
        email: employee.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    const obj = employee.toObject();
    delete obj.password;
    res.json({ token, expiresIn: "1hr", employee: obj });
  } catch (error) {
    res.send(500).json({ message: error.message });
  }
};
