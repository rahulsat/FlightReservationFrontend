import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Userdashboard from "./pages/userdashboard/userdashboard";
import Admindashboard from "./pages/admindashboard/admindashboard";
import Flights from "./components/UserRequired/Flights";
import Airports from "./components/UserRequired/Airports";
import Airline from "./components/UserRequired/Airline";
import Contact from "./components/UserRequired/Contact";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/user/dashboard"element={<Userdashboard/>}/>
        <Route path="/admin/dashboard"element={<Admindashboard/>}/>
        <Route path="/user/flights"element={<Flights/>}/>
        <Route path="/user/airports"element={<Airports/>}/>
        <Route path="/user/airline"element={<Airline/>}/>
        <Route path="/user/contact"element={<Contact/>}/>
      </Routes>
    </BrowserRouter>
  );
}
export default App;