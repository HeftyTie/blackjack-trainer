import { Routes, Route, Link, useLocation } from "react-router-dom";
import BlackjackTrainer from "./pages/index";
import Payouts from "./pages/payouts";

export default function App() {
  const location = useLocation();

  return (
    <div>
      <Routes>
        <Route path="/" element={<BlackjackTrainer />} />
        <Route path="/payouts" element={<Payouts />} />
      </Routes>

      <nav
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          width: "100%",
          display: "flex",
          justifyContent: "space-around",
          background: "#111",
          padding: "10px 0",
          borderTop: "2px solid #333",
          zIndex: 1000,
        }}
      >
        <NavButton to="/" active={location.pathname === "/"}>
          Blackjack
        </NavButton>
        <NavButton to="/payouts" active={location.pathname === "/payouts"}>
          Payouts
        </NavButton>
      </nav>
    </div>
  );
}

function NavButton({
  to,
  active,
  children,
}: {
  to: string;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      style={{
        textDecoration: "none",
        padding: "8px 16px",
        borderRadius: "10px",
        background: active ? "#007bff" : "#222",
        color: active ? "white" : "#aaa",
        fontWeight: active ? "bold" : "normal",
        transition: "background 0.3s, color 0.3s",
      }}
    >
      {children}
    </Link>
  );
}
