import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import axios from "axios";
axios.defaults.withCredentials = true;
import { BrowserRouter } from "react-router-dom";
import { AuthContextProvider } from "./context/authContext.jsx";
import {DarkThemeContextProvider} from "./context/DarkTheme.jsx"	
import {HelmetProvider} from "react-helmet-async";
ReactDOM.createRoot(document.getElementById("root")).render(

	<React.StrictMode>
		<HelmetProvider>
		<BrowserRouter>
			<AuthContextProvider>
				<DarkThemeContextProvider>
					<App />
				</DarkThemeContextProvider>
			</AuthContextProvider>
		</BrowserRouter>
		</HelmetProvider>
	</React.StrictMode>
);
