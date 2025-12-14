import React, { useEffect, useState } from "react";
import ARViewStatistics from "./ArViewStatistics";
import FeedbackSummary from "./FeedbackSummary";
import ModelInsights from "./ModelsInsights";
import Sidebar from "../../components/Sidebar";
 import { api } from "../../services/api";
import { toast } from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  const { username } = useParams();

  const [user, setUser] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [resUser, resRestaurant] = await Promise.all([
          api.get("/auth/profile"),
          api.get(`/v1/restaurant/${username}`),
        ]);

        const restaurantData =
          resRestaurant.data.restaurant || resRestaurant.data;

        setUser(resUser.data.user);
        setRestaurant(restaurantData);

        localStorage.setItem("uname", resUser.data.user.username);
        localStorage.setItem("rid", restaurantData._id);
      } catch (err) {
        const msg = err.response?.data?.message || "Failed to load data";
        toast.error(msg);

        if (err.response?.status === 404) {
          navigate("/404", { replace: true });
        }
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [username, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0c0f14] text-white">
        Loading...
      </div>
    );
  }

  if (!user || !restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0c0f14] text-white">
        Error loading dashboard.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0c0f14] text-white flex">
      <Sidebar owner={user} />

      <div className="flex-1 p-4 lg:p-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-lg lg:text-2xl font-bold">
            Dashboard – {user.username}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="lg:col-span-2">
            <ARViewStatistics restaurantId={username} />
          </div>
          <div className="lg:col-span-1">
            <ModelInsights restaurantId={username} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
 {user?.username && <FeedbackSummary username={user.username} />}
 
        </div>
      </div>
    </div>
  );
}
