import { NavLink, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard.jsx";
import Batches from "./pages/Batches.jsx";
import BatchForm from "./pages/BatchForm.jsx";
import Distributors from "./pages/Distributors.jsx";

export default function App() {
  return (
    <>
      <header>
        <strong>ExpiryGuard</strong>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/batches">Batches</NavLink>
          <NavLink to="/distributors">Distributors</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/batches" element={<Batches />} />
          <Route path="/batches/new" element={<BatchForm />} />
          <Route path="/batches/:id/edit" element={<BatchForm />} />
          <Route path="/distributors" element={<Distributors />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
