import "./App.css";
import { Route, Routes } from "react-router";
import Dashboard from "./pages/Dashboard";
import Landingpage from "./pages/Landingpage";
function App() {
  return (
    <>
      <Routes>
        <Route path={"/dashboard"} element={<Dashboard />} />
        <Route path={"/"} element={<Landingpage />} />
      </Routes>
    </>
  );
}

export default App;
