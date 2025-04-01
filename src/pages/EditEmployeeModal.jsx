import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { getApi, postApi, putApi } from "../axios/apiService";

export default function EditEmployeeModal({
  isVisibleEditModal,
  onClose,
  onEmpAdded,
  emp,
}) {
  const [formData, setFormData] = useState({
    emp_id: "",
    name: "",
    email: "",
    mobile: "",
    designation: "",
    role: "",
    gender: "male",
    married_status: "married",
    dob: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (emp) {
      setFormData({
        emp_id:emp.id || " ",
        name: emp.name || "",
        email: emp.email || "",
        mobile: emp.mobile || "",
        designation: emp.designation || "",
        role: emp.role || "",
        gender: emp.gender ?? "male",
        married_status: emp.married_status ?? "married",
        dob: emp.dob || "",
      });
    }
  }, [emp]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await postApi(API_ENDPOINTS.EMPLOYEE_UPDATE, formData);

      console.log("Employee updated successfully:", response.data);
      toast.success("Employee updated successfully!", {
        position: "top-right",
        autoClose: 2000,
      });

      // Reset form after successful submission
      setFormData({
        emp_id:emp.id || " ",
        name: "",
        email: "",
        mobile: "",
        designation: "",
        role: "",
        gender: "male",
        married_status: "married",
        dob: "",
      });
     
      // Navigate to the all employees page
      navigate("/employeelist");
      if (onEmpAdded) {
        await onEmpAdded();
      }
      // Close the modal
      onClose();
    } catch (error) {
      console.log("Error:", error);
      if (error.response) {
        console.error(
          "Server responded with error status:",
          error.response.status
        );
        console.error("Error details:", error.response.data);
        toast.error(
          `Error: ${error.response.data.message || "Something went wrong"}`
        );
      } else if (error.request) {
        console.error("No response received from server:", error.request);
        toast.error(
          "No response received from server. Please check your internet connection."
        );
      } else {
        console.error("Error setting up the request:", error.message);
        toast.error(`Error: ${error.message}`);
      }
    }
  };

  if (!isVisibleEditModal) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
        <div className="bg-white rounded-lg p-6 w-full max-w-5xl shadow-lg">
          <div className="flex justify-between items-center mb-4 ">
            <h2 className="text-xl font-bold">Edit Employee</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                ></path>
              </svg>
            </button>
          </div>
          <div className="p-4 custom-shadow max-h-[calc(100vh-100px)] overflow-y-auto custom-scrollbar">
            <form
              onSubmit={handleSubmit}
              className="bg-white  rounded-md md:p-3  p-2"
            >
              {/* Name Field */}
              <div className="mb-4">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="name"
                >
                  Name
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-4">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="name"
                >
                  Designation
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  name="designation"
                  type="text"
                  value={formData.designation}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Email Field */}
              <div className="mb-4">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="email"
                >
                  Email
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Mobile Field */}
              <div className="mb-4">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="mobile"
                >
                  Mobile number
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  name="mobile"
                  type="number"
                  value={formData.mobile}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Role Field */}
              <div className="mb-4">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="role"
                >
                  Role
                </label>
                <select
                  className="shadow appearance-none border rounded bg-[#F4F4F4] w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Role</option>
                  <option value="User">User</option>
                  <option value="Project Manager">Project Manager</option>
                  <option value="Team Lead">Team Lead</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>


              <div className="mb-4">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="mobile"
                >
                  Gendar
                </label>
                <select
                  name="gender"
                  id="type"
                  className="p-3 border rounded-lg bg-[#F4F4F4] w-full"
                  value={formData.gender || ""}
                  onChange={handleChange}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>

              <div className="mb-4">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="mobile"
                >
                  Married Status
                </label>
                <select
                  name="married_status"
                  id="type"
                  value={formData.married_status}
                  onChange={handleChange}
                  className="p-3 border rounded-lg bg-[#F4F4F4] w-full"
                >
                  <option value="married">Married</option>
                  <option value="unmarried">Unmarried</option>
                </select>
              </div>

              {/* DOB Field */}
              <div className="mb-4">
                <label
                  className="block text-gray-700 text-sm font-bold mb-2"
                  htmlFor="dob"
                >
                  Date of Birth
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  name="dob"
                  type="date"
                  value={formData.dob}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Submit Button */}
              <div className="flex items-center justify-between">
                <button
                  className="bg-[#613AEB] hover:bg-amber-400 cursor-pointer text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                  type="submit"
                >
                  Update Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}