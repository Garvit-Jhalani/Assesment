const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");
const connectDB = require("./config/db.js");

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => res.send("Employee API is running..."));

app.use("/api/employees", require("./routes/employeeRoutes.js"));
app.use("/api/auth", require("./routes/authRoutes.js"));

const PORT = process.env.PORT || 5000;

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
