// src/pages/Taskview.jsx
import React, { useEffect, useState } from "react";
import AddTaskModel from "./AddTaskModel";
import EditTaskModal from "./EditTaskModal";
import { Filter } from "lucide-react";
import AllTaskTable from "../components/AllTaskTable";
import { useTask } from "../ContextApi/TaskContext";

import Pagination from "../components/Pagination";

export default function Taskview() {
  const {
    allTask,
    isLoading,
    searchName,
    handleDelete,
    currentPage,
    handleSearchChange,
    fetchAllTask,
  } = useTask();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  return (
    <>
      <div className="overflow-hidden sm:ml-[250px] ml-[50px] bg-gradient-to-r from-[#FFFFFF] to-[#F0F4FF] ">
        <div className="mt-16 w-full h-[calc(100vh-4rem)] flex-1 overflow-x-hidden p-2 sm:p-6 bg-custom-light-blue overflow-y-auto bg-[#F6F6F6]">
          {/* WRITE MAIN CONTENT here */}
          <div className="bg-[#F6F6F6] w-full  ">
            <h1 className="font-semibold text-3xl sm:mb-7 mb-2">Task/Todo</h1>
            <div className="flex justify-between flex-col lg:flex-row mb-5">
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
              <div >
                <button
                  type="button"
                  onClick={() => setIsModalVisible(true)}
                  className="bg-[#613AEB] rounded-4xl px-[15px] py-[10px] text-white text-lg font-medium hover:bg-amber-400 hover:text-white transition duration-[0.2s] cursor-pointer inline-block"
                >
                  Add Task / Todo
                </button>
              </div>
            </div>
            <div className="w-full flex-1 overflow-x-hidden bg-custom-light-blue overflow-y-auto text-lg font-medium">
              <div className="mx-auto w-full">
                <div className="w-full bg-white p-6  rounded-4xl border shadow">
                  <section className="mb-5">
                    <h1 className="font-semibold">Task List</h1>
                  </section>
                  <section className="w-full h-full overflow-auto text-nowrap">
                    <AllTaskTable
                      setIsEditModalVisible={setIsEditModalVisible}
                      setSelectedTask={setSelectedTask}
                    />
                    <Pagination />
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AddTaskModel Modal */}

      <AddTaskModel
        isVisible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
      />

      {/* EditTaskModel Modal */}
      {/* {isEditModalVisible && (
        <EditTaskModal
          isVisibleEditModal={isEditModalVisible}
          onClose={() => setIsEditModalVisible(false)}
          // onTaskAdded={fetchTasks}
          task={selectedTask}
        />
      )} */}
    </>
  );
}
