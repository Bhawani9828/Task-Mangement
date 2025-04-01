import React from "react";
import { useTask } from "../ContextApi/TaskContext";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEmployee } from "../ContextApi/EmployeeContext";

export default function EmployeePagination() {
  const { currentPage, setCurrentPage, totalPages } = useEmployee();

  // Page range logic
  const getPageNumbers = () => {
    const maxVisiblePages = 5;
    let pages = [];

    if (totalPages <= maxVisiblePages) {
      pages = Array.from({ length: totalPages }, (_, i) => i + 1);
    } else if (currentPage <= 3) {
      pages = [1, 2, 3, 4, 5, "...", totalPages];
    } else if (currentPage >= totalPages - 2) {
      pages = [
        1,
        "...",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    } else {
      pages = [
        1,
        "...",
        currentPage - 1,
        currentPage,
        currentPage + 1,
        "...",
        totalPages,
      ];
    }

    return pages;
  };

  return (
    <div className="flex justify-end items-center mt-12 space-x-2">
      {/* Previous Button */}
      <button
        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
        disabled={currentPage === 1}
        className={`p-2 rounded-md bg-gray-200 text-gray-700 ${
          currentPage === 1
            ? "opacity-50 cursor-not-allowed"
            : "hover:bg-gray-300"
        }`}
      >
        <ChevronLeft size={20} />
      </button>

      {/* Page Numbers */}
      {getPageNumbers().map((page, index) => (
        <button
          key={index}
          onClick={() => typeof page === "number" && setCurrentPage(page)}
          className={`px-4 py-2 rounded-md text-sm font-semibold ${
            currentPage === page
              ? "bg-[#613aeb] text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
          disabled={page === "..."}
        >
          {page}
        </button>
      ))}

      {/* Next Button */}
      <button
        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
        disabled={currentPage >= totalPages}
        className={`p-2 rounded-md bg-gray-200 text-gray-700 ${
          currentPage >= totalPages
            ? "opacity-50 cursor-not-allowed"
            : "hover:bg-gray-300"
        }`}
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
