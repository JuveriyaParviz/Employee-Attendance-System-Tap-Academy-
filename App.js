import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Login from './pages/Login';
import EmployeeDashboard from './pages/EmployeeDashboard';
import AttendanceHistory from './pages/AttendanceHistory';
import Profile from './pages/Profile';

import ManagerDashboard from './pages/ManagerDashboard';
import AllAttendance from './pages/AllAttendance';
import Reports from './pages/Reports';

function App() {
  const { user } = useSelector(state => state.auth);

  if (!user) {
    return <Login />;
  }

  if (user.role === 'manager') {
    return (
      <Router>
        <div>
          <nav>
            <a href="/manager-dashboard">Dashboard</a>
            <a href="/all-attendance">All Attendance</a>
            <a href="/reports">Reports</a>
          </nav>
          <Routes>
            <Route path="/manager-dashboard" element={<ManagerDashboard />} />
            <Route path="/all-attendance" element={<AllAttendance />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </div>
      </Router>
    );
  }

  return (
    <Router>
      <div>
        <nav>
          <a href="/dashboard">Dashboard</a>
          <a href="/history">History</a>
          <a href="/profile">Profile</a>
        </nav>
        <Routes>
          <Route path="/dashboard" element={<EmployeeDashboard />} />
          <Route path="/history" element={<AttendanceHistory />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
