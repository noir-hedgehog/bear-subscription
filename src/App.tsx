import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "@/layouts/MainLayout";
import Dashboard from "@/pages/Dashboard";
import Subscriptions from "@/pages/Subscriptions";
import NewSubscription from "@/pages/subscriptions/NewSubscription";
import Templates from "@/pages/Templates";
import Recommendations from "@/pages/Recommendations";
import Analytics from "@/pages/Analytics";
import Profile from "@/pages/Profile";
import AIImport from "@/pages/AIImport";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useEffect } from "react";
import { useAuthStore } from "@/store/authStore";

export default function App() {
  const initialize = useAuthStore((state) => state.initialize);
  const isLoading = useAuthStore((state) => state.isLoading);

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="subscriptions" element={<Subscriptions />} />
            <Route path="subscriptions/new" element={<NewSubscription />} />
            <Route path="templates" element={<Templates />} />
            <Route path="recommendations" element={<Recommendations />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="profile" element={<Profile />} />
            <Route path="ai-import" element={<AIImport />} />
          </Route>
        </Route>
        
        {/* Catch all redirect to home (which will redirect to login if not authenticated) */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
