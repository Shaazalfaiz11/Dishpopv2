import React, { useState } from "react";
import { Plus, Menu, ChefHat, X } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import DishCard from "../../components/menu/DishCard.jsx";
import DishFilterBar from "../../components/menu/DishFilterBar.jsx";
import useMenu from "../../hooks/useMenu.js";
import Sidebar from "../../components/Sidebar.jsx";

const DishList = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = useNavigate();
  const { username } = useParams();

  const {
    dishes,
    filteredDishes,
    categories,
    statuses,
    statistics,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedStatus,
    setSelectedStatus,
    sortBy,
    setSortBy,
    toggleAvailability,
    deleteDish,
    clearFilters,
  } = useMenu();

  const handleAddNewDish = () => {
    navigate(`/${username}/menu/add`);
  };

  const handleEdit = (dish) => {
    navigate(`/${username}/dish/${dish._id}/edit`);
  };

  const handleRefresh = () => {
    alert("Refresh feature coming soon");
  };

  return (
    <div className="min-h-screen bg-[#0D1017] text-gray-100">
      {/* ================= HEADER ================= */}
      <header className="sticky top-0 z-50 bg-[#0D1017]/80 backdrop-blur-xl border-b border-[#1F2532]">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-gray-400 hover:text-white lg:hidden transition"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-500/15 flex items-center justify-center shadow-inner">
                <ChefHat className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h1 className="text-sm font-semibold tracking-wide text-blue-400">
                  AR Menu Manager
                </h1>
                <p className="text-[11px] text-gray-500">
                  Manage your restaurant dishes
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ================= PAGE LAYOUT ================= */}
      <div className="flex relative">
        {/* ================= MOBILE OVERLAY ================= */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* ================= SIDEBAR ================= */}
        <aside
          className={`
            z-50
            bg-[#0D1017]
            border-r border-[#1F2532]

            /* Mobile (drawer) */
            fixed inset-y-0 left-0 w-[280px]
            transform transition-transform duration-300 ease-out
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}

            /* Desktop */
            lg:static lg:translate-x-0 lg:w-[280px]
            lg:min-h-screen lg:h-auto
          `}
        >
          {/* Close button (mobile only) */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="absolute top-4 right-4 text-gray-400 hover:text-white lg:hidden"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Sidebar content */}
          <div className="min-h-screen h-auto">
            <Sidebar />
          </div>
        </aside>

        {/* ================= MAIN ================= */}
        <main className="flex-1 px-4 md:px-8 py-8">
          <div className="max-w-[1200px] mx-auto">
            {/* TOP BAR */}
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-gray-100">
                  Dish List
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Create, edit and manage AR-enabled dishes
                </p>
              </div>

              <button
                onClick={handleAddNewDish}
                className="inline-flex items-center gap-2
                px-5 py-3 rounded-xl
                bg-gradient-to-r from-blue-500 to-blue-400
                text-sm font-medium text-white
                shadow-[0_12px_35px_-12px_rgba(59,130,246,0.8)]
                hover:translate-y-[-1px]
                hover:shadow-[0_18px_45px_-15px_rgba(59,130,246,1)]
                transition-all"
              >
                <Plus className="w-4 h-4" />
                Add New Dish
              </button>
            </div>

            {/* FILTER BAR */}
            <div className="mb-6">
              <DishFilterBar
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                categories={categories}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                statuses={statuses}
                selectedStatus={selectedStatus}
                setSelectedStatus={setSelectedStatus}
                sortBy={sortBy}
                setSortBy={setSortBy}
                clearFilters={clearFilters}
                dishCount={filteredDishes.length}
                totalCount={dishes.length}
              />
            </div>

            {/* LIST */}
            <div className="space-y-4">
              {filteredDishes.length === 0 ? (
                <div className="text-center py-20 bg-[#11141D] rounded-2xl border border-[#232A37]">
                  <p className="text-gray-400 text-sm">
                    No dishes match your filters
                  </p>
                  <button
                    onClick={clearFilters}
                    className="mt-5 px-6 py-2.5 rounded-lg
                    bg-[#1C222B] hover:bg-[#2A313B]
                    text-sm text-gray-200 transition"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                filteredDishes.map((dish) => (
                  <DishCard
                    key={dish._id}
                    dish={dish}
                    onToggleAvailability={toggleAvailability}
                    onEdit={() => handleEdit(dish)}
                    onDelete={deleteDish}
                    onRefresh={() => handleRefresh(dish._id)}
                  />
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DishList;
