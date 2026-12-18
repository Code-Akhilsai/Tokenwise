import "./App.css";
import { Route, Routes } from "react-router";
import Dashboard from "./pages/Dashboard";
import Landingpage from "./pages/Landingpage";
import ReportPage from "./pages/ReportPage";
function App() {
  return (
    <>
      <Routes>
        <Route path={"/dashboard"} element={<Dashboard />} />
        <Route path={"/report/:shareId"} element={<ReportPage />} />
        <Route path={"/"} element={<Landingpage />} />
      </Routes>
    </>
  );
}

export default App;
