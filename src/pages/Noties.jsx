// src/pages/Noties.jsx
import React, { useEffect, useState } from "react";
import { getApi, postApi } from "../axios/apiService";
import { toast } from "react-toastify";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { Edit, Trash2 } from "lucide-react";
import Cookies from "js-cookie";
import Pagination2 from "../components/Pagination2";
import { Spin } from "antd";
import Swal from "sweetalert2";
export default function Noties() {
  const [allNotices, setAllNotices] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [formData, setFormData] = useState({
    id: null,
    title: "",
    description: "",
  });
 const Role = Cookies.get("role");
  useEffect(() => {
    fetchAllNotices(currentPage);
  }, [currentPage]);

  const fetchAllNotices = async (page = 1) => {
    setIsLoading(true);
    try {
      const response = await getApi(
        `${API_ENDPOINTS.NOTICE_LIST}?page=${page}`
      );

      // console.log("API Response:", response.data);

      if (response.data && response.data.notice_list) {
        setAllNotices(response.data.notice_list.data || []);
        setCurrentPage(response.data.notice_list.current_page);
        setTotalPages(response.data.notice_list.last_page || 1);
      }
    } catch (error) {
      console.error("Error fetching notices:", error);
      toast.error("Error fetching notices.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditNotice = (notice) => {
    setFormData(notice);
  };

  const handleSaveNotice = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      if (formData.id) {
        // **Update existing notice**
        await postApi(API_ENDPOINTS.NOTICE_UPDATE, {
          notice_id: formData.id,
          title: formData.title,
          description: formData.description,
        });
        toast.success("Notice updated successfully!");
        setAllNotices((prev) =>
          prev.map((notice) => (notice.id === formData.id ? formData : notice))
        );
      } else {
        const response = await postApi(API_ENDPOINTS.NOTICE_CREATE, formData);
        toast.success("Notice created successfully!");

        if (response.data && response.data.notice) {
          setAllNotices((prev) => [...prev, response.data.notice]);
        } else {
          fetchAllNotices();
        }
      }

      setFormData({ id: null, title: "", description: "" });
    } catch (error) {
      console.error("Error saving notice:", error);
      toast.error("Failed to save notice.");
    }
  };

  const handleDeleteNotice = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      try {
        await postApi(API_ENDPOINTS.NOTICE_DELETE, { notice_id: id });

        setAllNotices((prevNotices) =>
          prevNotices.filter((notice) => notice.id !== id)
        );

        Swal.fire("Deleted!", "Your notice has been deleted.", "success");
      } catch (error) {
        console.error("Error deleting notice:", error);
        toast.error("Failed to delete notice.");
      }
    }
  };

  const filteredNotices = allNotices.filter(
    (notice) =>
      (notice.title ? notice.title.toLowerCase() : "").includes(
        searchQuery.toLowerCase()
      ) ||
      (notice.description ? notice.description.toLowerCase() : "").includes(
        searchQuery.toLowerCase()
      )
  );

  return (
    <div className="overflow-hidden sm:ml-[250px] ml-[50px]">
      <div className="mt-16 w-full h-[calc(100vh-4rem)] flex-1 overflow-x-hidden p-2 sm:p-6 bg-custom-light-blue overflow-y-auto bg-[#F6F6F6]">
        <div>
          {/* Add / Edit Notice Form */}
          {Role === "Admin" && (
          <div className="bg-white p-6 rounded-4xl shadow-md">
            <h2 className="text-2xl font-semibold mb-4">
              {formData.id ? "Edit Notice" : "Add Notice"}
            </h2>
            <form onSubmit={handleSaveNotice}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Notice Name</label>
                <input
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  type="text"
                  placeholder="Enter Name"
                  className="w-full px-4 py-4 border rounded-xl focus:outline-none bg-[#F4F4F4]"
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Type Something..."
                  className="w-full px-4 py-4 border rounded-xl focus:outline-none bg-[#F4F4F4]"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-[#613AEB] text-white px-6 py-2 rounded-4xl cursor-pointer"
                >
                  {formData.id ? "Update" : "Save"}
                </button>

                {formData.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({ id: null, title: "", description: "" })
                    }
                    className="bg-gray-500 text-white px-6 py-2 rounded-4xl cursor-pointer ml-2"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
          )}
          {/* Notices List with Edit & Delete */}
          <div className="bg-white p-6 rounded-4xl shadow-md mt-6">
            <h2 className="text-2xl font-semibold mb-4">All Notices</h2>
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-4 mb-4 border rounded-xl focus:outline-none bg-[#f4f4f4]"
            />

            {/* Table */}
            {isLoading ? (
              <section className="w-full h-full overflow-auto flex justify-center items-center p-10">
                <Spin tip="Loading" size="large" />{" "}
              </section>
            ) : (
              <div className="w-full h-full overflow-auto text-nowrap">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr>
                      <th className="px-4 py-2 text-sm md:text-lg text-[#B5B7C0]">Notice Name</th>
                      <th className="px-4 py-2 text-sm md:text-lg text-[#B5B7C0]">Description</th>
                      {Role === "Admin" && (
                      <th className="px-4 py-2 text-[#B5B7C0]">Actions</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredNotices.length > 0 ? (
                      filteredNotices.map((notice) => (
                        <tr key={notice.id} className="border-t text-sm md:text-lg ">
                          <td className="px-4 py-2 font-medium capitalize">
                            {notice.title}
                          </td>
                          <td className="px-4 py-2 text-gray-600 capitalize">
                            {notice.description}
                          </td>
                          {Role === "Admin" && (
                          <td className="px-4 py-2 flex space-x-2">
                            <button
                              onClick={() => handleEditNotice(notice)}
                              className="bg-[#613AEB] text-white px-3 py-2 rounded-xl text-sm flex items-center hover:bg-[#000] hover:text-white transition duration-[0.2s] cursor-pointer gap-2"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteNotice(notice.id)}
                              className="bg-[#bd5252] text-white px-3 py-2 rounded-xl text-sm flex items-center hover:bg-[#000] hover:text-white transition duration-[0.2s] cursor-pointer gap-2"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                          )}
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="3"
                          className="px-4 py-2 text-center text-gray-500"
                        >
                          No notices found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                {isLoading && (
                  <p className="text-center text-gray-500">Loading...</p>
                )}

                <Pagination2
                  currentPage={currentPage}
                  setCurrentPage={setCurrentPage}
                  totalPages={totalPages}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
