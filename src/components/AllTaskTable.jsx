import React, { useEffect, useMemo } from "react";
import moment from "moment";
import {  Eye } from "lucide-react";
import { useTask } from "../ContextApi/TaskContext";
import Spin from "antd/es/spin";
import Tooltip from "antd/es/tooltip";
import { useNavigate } from "react-router-dom";

export default function AllTaskTable() {
  const {
    allTask,
    baseUrl,
    isLoading,
    currentPage,
    searchName,
    fetchAllTask,
  } = useTask();

  useEffect(() => {
    fetchAllTask(currentPage, searchName);
  }, [currentPage, searchName]);

  const navigate = useNavigate();

  const taskProgressMap = useMemo(() => {
    return allTask?.reduce((acc, task) => {
      if (!task.created_at || !task.due_date) acc[task.id] = 0;
      else {
        const createdAt = moment(task.created_at);
        const dueDate = moment(task.due_date);
        const now = moment();
        if (now.isBefore(createdAt)) acc[task.id] = 0;
        else if (now.isAfter(dueDate)) acc[task.id] = 100;
        else {
          const totalDuration = dueDate.diff(createdAt, "seconds");
          const elapsedTime = now.diff(createdAt, "seconds");
          acc[task.id] = Math.floor(
            Math.min((elapsedTime / totalDuration) * 100, 100)
          );
        }
      }
      return acc;
    }, {});
  }, [allTask]);

  return (
    <>
      {isLoading ? (
     
     <section className="w-full h-full overflow-auto flex justify-center items-center p-10">
     <Spin tip="Loading" style={{ color: "red" }} size="large" />{" "}
   </section>
       
      ) : (
        <table className="table-auto w-full rounded-lg ">
          <thead>
            <tr className="bg-gray-200 text-gray-700 text-left text-sm uppercase">
              <th className="px-4 py-2">Task Name</th>
              <th className="px-4 py-2">Team Member</th>
              <th className="px-4 py-2">Due Date</th>
              <th className="px-4 py-2">Progress</th>
              <th className="px-4 py-2">Todo Creator</th>
              <th className="px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {allTask?.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center py-4">
                  No tasks available.
                </td>
              </tr>
            ) : (
              allTask?.map((task) => {
                const progress = taskProgressMap[task.id] || 0;

                return (
                  <tr key={task.id} className="border-t border-b text-left text-sm">
                    <td className="px-4 py-2 capitalize">{task.task_name}</td>
                    <td className="px-6 py-4 text-sm">
                      {task.assaign_id?.length > 0 ? (
                        <div className="flex -space-x-2">
                          {task.assaign_id
                            .filter((user) => user !== null)
                            .map((user) => (
                              <Tooltip
                                key={user.id}
                                title={user.name || "User"}
                              >
                                {user.profile_image ? (
                                  <img
                                    src={`${baseUrl}/${user.profile_image}`}
                                    alt={user.name || "User"}
                                    className="w-8 h-8 rounded-full border-2 border-white"
                                    loading="lazy"
                                  />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-[#613AEB] flex items-center justify-center text-xs font-bold text-white border-2 border-white">
                                    {user?.name?.charAt(0)?.toUpperCase() ||
                                      "U"}
                                  </div>
                                )}
                              </Tooltip>
                            ))}
                        </div>
                      ) : (
                        "No employee assigned"
                      )}
                    </td>
                    <td className="px-4 py-2">
                      {moment(task.due_date).format("ll hh:mm A")}
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center">
                        <div className="w-40 h-[7px] bg-[#E8F0E4] rounded-full overflow-hidden border">
                          <div
                            className={`h-full ${
                              progress <= 30
                                ? "bg-red-500"
                                : progress <= 70
                                ? "bg-yellow-500"
                                : "bg-green-500"
                            } rounded-full`}
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                        <span className="ml-3 text-sm text-gray-700">
                          {progress}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2">
                    {task.todo_creator}
                    </td>
                    <td className="px-4 py-2 ">
                    <Tooltip placement="bottom" title="View" >
                      <button
                        onClick={() => {
                          if (task.id) {
                            
                            navigate(`/assigned-todo-details/${task.id}`);
                          } else {
                            console.error("Todo ID is missing!");
                          }
                        }}
                        className="bg-[#613AEB] text-white px-3 py-2 rounded-xl text-sm flex items-center hover:bg-amber-400 cursor-pointer transition gap-2"
                      >
                        <Eye size={14}/>
                      </button>
                       </Tooltip>
                      {/* <button
                        onClick={() => {
                          setSelectedTask(task);
                          setIsEditModalVisible(true);
                        }}
                        className="bg-[#613AEB] text-white px-3 py-2 rounded-xl text-sm flex items-center hover:bg-[#000] transition gap-2"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => {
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
                              handleDelete(task.id);
                              Swal.fire(
                                "Deleted!",
                                "Your task has been deleted.",
                                "success"
                              );
                            }
                          });
                        }}
                        className="bg-[#bd5252] text-white px-3 py-2 rounded-xl text-sm flex items-center hover:bg-[#000] transition gap-2"
                      >
                        <Trash2 size={14} />
                      </button> */}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      )}
    </>
  );
}
