import React, { useEffect, useState } from "react";
import { getApi, postApi, deleteApi } from "../axios/apiService";
import { toast } from "react-toastify";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { Eye, Edit, Trash2, UserCircle, Filter, UserPlus } from "lucide-react";
export default function Category() {
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  //  Get All Categories
  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const response = await getApi(API_ENDPOINTS.CATEGORY_LIST);
      if (response.data && Array.isArray(response.data.category_list)) {
        setCategories(response.data.category_list);
      } else {
        setCategories([]); 
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Failed to fetch categories.");
    } finally {
      setIsLoading(false);
    }
  };

  //  Add New Category
  const handleAddCategory = async () => {
    if (!categoryName.trim()) {
      toast.error("Please enter a category name.");
      return;
    }

    try {
      const response = await postApi(API_ENDPOINTS.CATEGORY_CREATE, {
        name: categoryName,
      });

      toast.success("Category added successfully!");
      setCategories([...categories, response.data.category_list]); 
      setCategoryName(""); // Reset input
      fetchCategories()
    } catch (error) {
      console.error("Error adding category:", error);
      toast.error("Failed to add category.");
    }
  };

  //  Delete Category
  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?"))
      return;

    try {
      await deleteApi(API_ENDPOINTS.CATEGORY_DELETE, { category_id: id });
      toast.success("Category deleted successfully!");
      setCategories(categories.filter((cat) => cat.id !== id));
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Failed to delete category.");
    }
  };

  return (
    <div className="overflow-hidden sm:ml-[250px] ml-[50px]">
      <div className="mt-16 w-full h-[calc(100vh-4rem)] flex-1 overflow-x-hidden p-2 sm:p-6 bg-custom-light-blue overflow-y-auto bg-[#F6F6F6]">
        {/* Add Category Section */}
        <div className="bg-white px-6 py-10 rounded-4xl shadow-md">
          <h2 className="text-2xl font-semibold mb-4">Add Category</h2>
          <label className="block text-gray-700 text-sm font-medium mb-2">
            New Category
          </label>
          <input
            type="text"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            placeholder="Enter Category"
            className="w-full px-4 py-4 border rounded-xl bg-[#F4F4F4] focus:outline-none focus:ring-2 focus:ring-gray-300"
          />
          <div className="flex justify-end">
            <button
              onClick={handleAddCategory}
               className=" mt-5 py-[10px] px-[20px]  text-white rounded-4xl cursor-pointer bg-indigo-600 hover:bg-amber-400"
            >
              Save
            </button>
          </div>
        </div>

        {/* All Categories Section */}
        <div className="mt-6">
          <h2 className="text-2xl font-semibold mb-4">All Categories</h2>
          {categories?.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {categories.map((category) =>
                category && category.name ? (
                  <div
                    key={category.id}
                    className="bg-white p-4 rounded-md shadow-md text-center flex justify-between items-center"
                  >
                    <span>{category.name}</span>
                    {/* <button
                      onClick={() => handleDeleteCategory(category.id)}
                      className="text-red-500  px-2 py-1 rounded"
                    >
                      <Trash2 size={14} />
                    </button> */}
                  </div>
                ) : null
              )}
            </div>
          ) : (
            <p className="text-gray-500">No categories found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
