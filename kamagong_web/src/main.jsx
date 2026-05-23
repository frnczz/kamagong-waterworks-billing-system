import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom"; // Enables routing in the app
import "./index.css";
import App from "./App.jsx"; // Main component that contains routes

createRoot(document.getElementById("root")).render(
	<StrictMode>
		<BrowserRouter>
			<App /> {/* This will handle all page navigation */}
		</BrowserRouter>
	</StrictMode>
);
