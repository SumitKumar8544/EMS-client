import { useEffect, useState } from "react";

function App() {
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    salary: "",
  });
  
  // New States for requested features
  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  const API_URL = "https://ems-server-3ss2.onrender.com/employees";

  // FETCH EMPLOYEES
  const getEmployees = async () => {
    const response = await fetch(API_URL);
    const data = await response.json();
    setEmployees(data);
  };

  useEffect(() => {
    getEmployees();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ADD / EDIT EMPLOYEE
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.department || !formData.salary) return;

    if (editId) {
      // UPDATE (Edit Mode)
      await fetch(`${API_URL}/${editId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      setEditId(null);
    } else {
      // ADD (Normal Mode)
      await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
    }

    // Reset Form
    setFormData({
      name: "",
      department: "",
      salary: "",
    });

    getEmployees();
  };

  // START EDITING
  const startEdit = (employee) => {
    setEditId(employee.id);
    setFormData({
      name: employee.name,
      department: employee.department,
      salary: employee.salary,
    });
  };

  // CANCEL EDITING
  const cancelEdit = () => {
    setEditId(null);
    setFormData({
      name: "",
      department: "",
      salary: "",
    });
  };

  // DELETE EMPLOYEE
  const deleteEmployee = async (id) => {
    await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });
    getEmployees();
  };

  // Dynamic derivation of unique departments for the dropdown menu
  const departments = [...new Set(employees.map((emp) => emp.department))].filter(Boolean);

  // SEARCH & FILTER LOGIC
  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept =
      selectedDepartment === "" || employee.department === selectedDepartment;
    return matchesSearch && matchesDept;
  });

  return (
    <div className={`app-wrapper ${darkMode ? "dark" : ""}`}>
      <div className="container">
        
        {/* Dark Mode Toggle Button */}
        <div className="header-actions">
          <button className="theme-btn" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>
        </div>

        <h1>Employee Management System</h1>

        {/* Employee Counters */}
        <div className="stats-panel">
          <div>Total Employees: <strong>{employees.length}</strong></div>
          <div>Filtered Results: <strong>{filteredEmployees.length}</strong></div>
        </div>

        {/* Search & Filter Controls */}
        <div className="controls-row">
          <input
            type="text"
            placeholder="Search by name or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="filter-select"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {/* Submission Form */}
        <form onSubmit={handleSubmit} className="form">
          <input
            type="text"
            name="name"
            placeholder="Employee Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="department"
            placeholder="Department"
            value={formData.department}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="salary"
            placeholder="Salary"
            value={formData.salary}
            onChange={handleChange}
            required
          />

          <button type="submit" className={editId ? "update-btn" : "add-btn"}>
            {editId ? "Update Employee" : "Add Employee"}
          </button>
          
          {editId && (
            <button type="button" className="cancel-btn" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </form>

        {/* Grid Display */}
        <div className="employee-grid">
          {filteredEmployees.map((employee) => (
            <div key={employee.id} className="card">
              <h3>{employee.name}</h3>
              <p>Department: {employee.department}</p>
              <p>Salary: ₹{employee.salary}</p>
              
              <div className="card-actions">
                <button className="edit-btn" onClick={() => startEdit(employee)}>
                  Edit
                </button>
                <button
                  className="delete-btn"
                  onClick={() => deleteEmployee(employee.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;