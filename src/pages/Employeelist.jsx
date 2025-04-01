import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import AddEmployeeModal from "./AddEmployeeModal";
import { Eye, Edit, Trash2, UserCircle, Filter, UserPlus } from "lucide-react";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { getApi, postApi } from "../axios/apiService";
import EditEmployeeModal from "./EditEmployeeModal";
import { useEmployee } from "../ContextApi/EmployeeContext";
import Pagination2 from "../components/Pagination2";
import EmployeePagination from "../components/EployeePagination";
import { Spin } from "antd";
import Swal from "sweetalert2";
export default function Employeelist() {
  // const [allEmployee, setAllEmployee] = useState([]);
  // const [isLoading, setIsLoading] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedEmpl, setSelectedEmpl] = useState(null);
  const {
    allEmployee,
    fetchEmployees,
    isLoading,
    handleDelete,
    totalPages,
    currentPage,
    searchName,
    setSearchName,
    handleSearchChange,
  } = useEmployee();

  // console.log(JSON.stringify(allEmployee, null, 2));
  // const handleSearchChange = (e) => {
  //   setSearchName(e.target.value);
  // };
  const confirmDelete = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        handleDelete(id);
        Swal.fire("Deleted!", "Your meeting has been deleted.", "success");
      }
    });
  };
  // const confirmDelete = (id) => {
  //   if (window.confirm("Are you sure you want to delete this Task?")) {
  //     handleDelete(id); // Pass _id correctly
  //   }
  // };
  return (
    <>
      <div className="overflow-hidden sm:ml-[250px] ml-[50px]">
        <div className="mt-16 w-full h-[calc(100vh-4rem)] flex-1 overflow-x-hidden p-2 sm:p-6 bg-custom-light-blue overflow-y-auto bg-[#F6F6F6]">
          {/* WRITE MAIN CONTENT here */}
          <div className="bg-[#F6F6F6] w-full ">
            <h1 className="font-semibold text-3xl sm:mb-7 mb-2">Employee</h1>
            <div className="flex justify-between flex-col sm:flex-row mb-5">
              <div className="flex gap-5 gap mb-3">
                <input
                  type="text"
                  placeholder="Search"
                  value={searchName}
                  onChange={handleSearchChange}
                  className="bg-white px-4 py-2.5 rounded-4xl border border-[#EAE8E8] outline-none  min-w-[150px] sm:min-w-[350px]"
                />
                <div className="min-h-[48px] min-w-[48px] bg-[#613AEB] rounded-4xl flex justify-center items-center">
                  <Filter size={22} color="white" />
                </div>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setIsModalVisible(true)}
                  className="bg-[#613AEB] rounded-full px-4 py-2 text-white text-lg font-medium flex items-center gap-2 
             hover:bg-amber-400  hover:text-white transition duration-200 cursor-pointer 
             hover:shadow-[0_0_20px_rgba(255,255,255,0.6)]"
                >
                  <UserPlus size={20} strokeWidth={2} /> Add Employee
                </button>
              </div>
            </div>
            <div className="w-full flex-1 overflow-x-hidden bg-custom-light-blue overflow-y-auto text-lg font-medium">
              <div className="mx-auto w-full">
                <div className="w-full bg-white sm:px-6 p-2 sm:py-4  rounded-4xl border shadow">
                  <section className="mb-5">
                    <h1 className="font-semibold">Employee List</h1>
                  </section>
                  {isLoading ? (
                    <section className="w-full h-full overflow-auto flex justify-center items-center p-10">
                      <Spin tip="Loading" size="large" />{" "}
                    </section>
                  ) : (
                    <section className="w-full h-full overflow-auto text-nowrap">
                      <table className="w-full rounded-lg">
                        <thead>
                          <tr className="bg-gray-200 text-gray-700 text-left text-sm uppercase">
                            <th className="px-6 py-3 border-b text-left text-sm font-medium text-gray-500">
                              Employee Name
                            </th>
                            <th className="px-6 py-3 border-b text-left text-sm font-medium text-gray-500">
                              Email
                            </th>
                            <th className="px-6 py-3 border-b text-left text-sm font-medium text-gray-500">
                              Contact No.
                            </th>
                            <th className="px-6 py-3 border-b text-left text-sm font-medium text-gray-500">
                              Designation
                            </th>

                            <th className="px-6 py-3 border-b text-start text-sm font-medium text-gray-500">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {isLoading ? (
                            <tr>
                              <td colSpan="4" className="text-center py-4">
                                Loading...
                              </td>
                            </tr>
                          ) : allEmployee?.length === 0 ? (
                            <tr>
                              <td colSpan="4" className="text-center py-4">
                                No employee available.
                              </td>
                            </tr>
                          ) : (
                            allEmployee?.map((emp, index) => (
                              <tr
                                key={index}
                                className="border-t border-b text-left text-sm"
                              >
                                <td className="px-4 py-2 capitalize">
                                  {emp.name}
                                </td>
                                {/* <td className="px-4 py-2">{task.created_at}</td> */}

                                <td className="px-4 py-2">{emp.email}</td>
                                <td className="px-4 py-2 text-[#613AEB]">
                                  {emp.mobile}
                                </td>
                                <td className="px-4 py-2 ">
                                  {emp.designation}
                                </td>
                                <td className="px-4 py-2 flex space-x-2">
                                  {/* <button className="bg-[#52a8bd] text-white px-4 py-2 rounded-xl text-sm flex items-center hover:bg-[#000] hover:text-white transition duration-[0.2s] cursor-pointer gap-2">
                                  <Eye size={16} />
                                </button> */}
                                  <button
                                    onClick={() => {
                                      setSelectedEmpl(emp);
                                      setIsEditModalVisible(true);
                                    }}
                                    className="bg-[#613AEB] text-white px-3 py-2 rounded-xl text-sm flex items-center hover:bg-amber-400  hover:text-white transition duration-[0.2s] cursor-pointer gap-2"
                                  >
                                    <Edit size={14} />
                                  </button>
                                  <button
                                    onClick={() => confirmDelete(emp.id)}
                                    className="bg-[#bd5252] text-white px-3 py-2 rounded-xl text-sm flex items-center hover:bg-amber-400  hover:text-white transition duration-[0.2s] cursor-pointer gap-2"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                      <EmployeePagination />
                    </section>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AddEmployeeModal
        isVisible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
      />

      {/* EditTaskModel Modal */}
      {isEditModalVisible && (
        <EditEmployeeModal
          isVisibleEditModal={isEditModalVisible}
          onClose={() => setIsEditModalVisible(false)}
          onEmpAdded={fetchEmployees}
          emp={selectedEmpl}
        />
      )}
    </>
  );
}
