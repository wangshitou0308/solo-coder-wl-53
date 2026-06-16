import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "@/components/Layout/Header";
import Home from "@/pages/Home";
import Schedule from "@/pages/Schedule";
import ArtistCenter from "@/pages/ArtistCenter";
import DashboardPage from "@/pages/DashboardPage";
import AdminPage from "@/pages/AdminPage";
import PerformanceDetail from "@/pages/PerformanceDetail";
import CitizenCenter from "@/components/Citizen/CitizenCenter";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/artist" element={<ArtistCenter />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/performance/:id" element={<PerformanceDetail />} />
          <Route path="/citizen" element={<CitizenCenter />} />
        </Routes>
      </div>
    </Router>
  );
}
