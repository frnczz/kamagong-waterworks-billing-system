import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import RegisterAdmin from "./pages/registerAdmin";
import ForgotPassword from "./pages/ForgotPassword";

const App = () => {
	return (
		<Routes>
			{/* Define routes for Login and Dashboard */}
			<Route path="/login" element={<Login />} />
			<Route path="/dashboard" element={<Dashboard />} />
			<Route path="/register-admin" element={<RegisterAdmin />} />
			<Route path="/forgot-password" element={<ForgotPassword />} />

			{/* Redirect to Login page if no matching route is found */}
			<Route path="*" element={<Login />} />
		</Routes>
	);
};

export default App;
