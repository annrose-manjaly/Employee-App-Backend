const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');

const app = express();

// ---------- MIDDLEWARE ----------
app.use(express.json());   // parse JSON body
app.use(cors());           // allow cross-origin requests

// ---------- MONGODB CONNECTION ----------
// Recommended: set MONGODB_URI in environment variables for security.
// Fallback to the hard-coded connection (only for quick local testing).
// NOTE: change 'employeeDB' to your actual DB name if you used a different one.
const CONNECTION_STRING = process.env.MONGODB_URI ||
  'mongodb+srv://admin:thebible123@cluster0.bwfyjh8.mongodb.net/employeeDB?retryWrites=true&w=majority';

mongoose.connect(CONNECTION_STRING, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log(' MongoDB connected successfully'))
  .catch(err => console.error(' MongoDB connection error:', err.message));

// ---------- SCHEMA & MODEL ----------
const employeeSchema = new mongoose.Schema({
  name: String,
  department: String,
  salary: Number,
 });

const Employee = mongoose.model('Employee', employeeSchema);

// ---------- API ROUTES ----------
// POST: Add new employee
app.post('/api/employees', async (req, res) => {
  try {
    const newEmployee = new Employee(req.body);
    await newEmployee.save();
    res.status(201).json({ message: 'Employee added successfully!' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add employee' });
  }
});

// GET all employees
app.get('/api/employees', async (req, res) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single employee by ID
app.get('/api/employees/:id', async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create new employee
app.post('/api/employees', async (req, res) => {
  try {
    const newEmployee = new Employee(req.body);
    const saved = await newEmployee.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update employee
app.put('/api/employees/:id', async (req, res) => {
  try {
    const updated = await Employee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: 'Employee not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE employee
app.delete('/api/employees/:id', async (req, res) => {
  try {
    const deleted = await Employee.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ---------- SERVE FRONTEND (dist folder) ----------
// Ensure 'dist' folder (frontend build) is at the same level as app.js
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

// SPA fallback: send index.html for any non-API GET route
app.get(/^(?!\/api\/).*/, (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

// ---------- START SERVER ----------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));