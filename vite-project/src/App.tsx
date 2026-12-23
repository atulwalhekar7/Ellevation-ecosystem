import { Routes, Route, useLocation, Navigate } from 'react-router-dom';

import EllevationNavbar from './Components/Navbar';
import Footer from './Components/Footer';
import EllevationHubBusinessProfile from "./Components/Business Profile/EllevationHubBusinessProfile";


import Home from './Pages/Home';
import About from './Pages/About';
import Conversations from './Pages/Conversations';
import SocialMedia from './Pages/SocialMedia';
import JoinUs from './Pages/JoinUs';
import Alliances from './Pages/Alliances';
import Directories from './Pages/Directories';
import Connect from './Pages/Connect';
import Contact from './Pages/Contact';
import MsEllevation from './Pages/MsEllevation';
import EllevationHub from './Pages/EllevationHub';
import Journey from './Pages/your-journey';
import Event from './Pages/Event';
import PrivacyPolicy from './Components/Privacy-Policy';
import TermsCondition from './Components/TermsCondition';
import OnboardingForm from "./Pages/onboarding-form";
import EventDetailPage from "./Pages/EventDetailPage";



import ScrollToUp from "./Components/ScrollToTop";
import FeedbackComplaintPage from './Components/FeedbackComplaintPage';

function App() {
  const { pathname } = useLocation();
const hideNavbar = [
  "/",
  "/ellevation-hub",
  "/ms-ellevation",
  "/ellevationhub-business-profile",
].includes(pathname);

const hideFooter = pathname === "/ellevationhub-business-profile";
  return (
    <>
    <ScrollToUp />
{!hideNavbar && <EllevationNavbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        
        <Route path="/about" element={<About />} />
        
        <Route path="/Conversations" element={<Conversations />} />
        <Route path="/content/social-media" element={<SocialMedia />} />
        
        <Route path="/get-involved/join" element={<JoinUs />} />
        <Route path="/get-involved/alliances" element={<Alliances />} />
        <Route path="/get-involved/directories" element={<Directories />} />
        
        <Route path="/Connect" element={<Connect />} />
        <Route path="/feedback-complaints" element={<FeedbackComplaintPage />} />
      
        <Route path="/contact" element={<Contact />} />
        <Route path="/ms-ellevation" element={<MsEllevation />} />
        <Route path="/ellevation-hub" element={<EllevationHub />} />
        <Route path="/hub" element={<Navigate to="/ellevation-hub" replace />} />
        <Route path="/your-journey" element={<Journey />} />
        <Route path="/Event" element={<Event />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-condition" element={<TermsCondition />} />
        <Route path="/onboarding-form" element={<OnboardingForm />} />
<Route path="/ellevationhub-business-profile" element={<EllevationHubBusinessProfile />} />
<Route path="/events/:id" element={<EventDetailPage />} />
        </Routes>
      {!hideFooter && <Footer />}
    </>
  );
}

export default App;