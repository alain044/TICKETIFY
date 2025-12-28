import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AppNavbar from './components/Navbar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Tickets from './pages/Tickets.jsx';
import TicketDetail from './pages/TicketDetail.jsx';
import CreateTicket from './pages/CreateTicket.jsx';
import Buses from './pages/Buses.jsx';
import Chatbot from "./components/Chatbot";


function App() {
  return (
    
    <Router>
      <div className="App">
      {/* your existing components */}
      <Chatbot /> {/* This makes it float on all pages */}
    </div>
      <AppNavbar />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/tickets" element={<Tickets />} />
        <Route path="/tickets/:id" element={<TicketDetail />} />
        <Route path="/create-ticket" element={<CreateTicket />} />
        <Route path="/buses" element={<Buses />} />
      </Routes>
    </Router>
  );
}

export default App;
