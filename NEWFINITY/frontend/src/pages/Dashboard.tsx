import { useEffect, useState } from "react";
import api from "../lib/api";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/profile");
        setUser(res.data.user);
      } catch {
        localStorage.removeItem("token");
        navigate("/login");
      }
    };
    fetchUser();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <motion.div
      className="flex flex-col justify-center items-center h-screen bg-gray-50 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <h1 className="text-3xl font-semibold mb-4">
        Welcome, {user ? user.name : "Loading..."} 👋
      </h1>
      <p className="text-gray-600 mb-6">This is a protected route.</p>
      <Button onClick={handleLogout}>Logout</Button>
    </motion.div>
  );
}
