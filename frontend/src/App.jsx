
import {  Route, Routes } from "react-router-dom";
import Chat from "./pages/Chat";
import Signup from "./pages/Signup";
import Home from "./pages/Home";

import { ToastContainer } from 'react-toastify';
import { Navigate } from "react-router-dom";

import { useAuthContext } from "./context/authContext.jsx";
import News from "./pages/News.jsx";
import StudyZone from "./pages/StudyZone.jsx";
import Admin from "./pages/Admin.jsx";
import Events from "./pages/Events.jsx";
import Leadboard from "./pages/Leadboard.jsx";
import Collabrate from "./pages/Collabrate.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import AboutUs from "./pages/AboutUs.jsx";
import ContactUs from "./pages/ContactUs.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";

function App() {
	const {authUser}=useAuthContext()
	const guard = (el) => (authUser ? el : <Navigate to="/" replace />)
	const adminOnly = (el) => (authUser?.isAdmin ? el : <Navigate to="/" replace />)
	return (
		<>

			<Routes>
				<Route path='/' element={ authUser?<Home/>	:  <Signup />} />
				<Route path='/news' element={guard(<News/>)} />
				<Route path='/study-zone' element={guard(<StudyZone/>)} />
				<Route path='/OnlyForAdmin' element={adminOnly(<Admin/>)} />
				<Route path='/events' element={guard(<Events/>)} />
				<Route path='/chat' element={guard(<Chat/>)} />
				<Route path='/Leadboard' element={<Leadboard/>} />
				<Route path="/profile/:id" element={guard(<ProfilePage />)} />
				<Route path='/collabrate' element={guard(<Collabrate/>)} />
				<Route path='/about-us' element={<AboutUs/>} />
				<Route path='/contact-us' element={<ContactUs/>} />
				<Route path='/privacy-policy' element={<PrivacyPolicy/>} />
			</Routes>
			<ToastContainer/>
		</>
	);
}


export default App;
