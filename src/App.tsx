import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { ChannelPage } from "./pages/ChannelPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";

function App() {
  return (
    <Router>
      <div>
        <Routes>
          {/* Main page */}
          <Route path="/" element={<HomePage />} />

          {/* Channel page */}
          <Route path="/channel/:channelId" element={<ChannelPage />} />

          {/* Register page */}
          <Route path="/register" element={<RegisterPage />} />

          {/* Login page */}
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
