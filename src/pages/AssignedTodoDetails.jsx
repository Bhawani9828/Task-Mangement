import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Spin, message } from "antd";
import { getApi, postApi } from "../axios/apiService";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { ArrowLeft } from "lucide-react";
import dayjs from "dayjs";

import StatusDropdown from "../components/StatusDropdown";
import moment from "moment";
import { useTask } from "../ContextApi/TaskContext";
import { Edit, Trash2 } from "lucide-react";
import EditTaskModal from "./EditTaskModal";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { TaskDetails } from "../components/TaskDetails";
import { AssignedTasksTable } from "../components/AssignedTasksTable";

export default function AssignedTodoDetails() {
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const { todoId } = useParams();
  const [todoDetails, setTodoDetails] = useState([]);
  const [todoDetailsbyId, setTodoDetailsbyId] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userType, setUserType] = useState("");
  const navigate = useNavigate();
  const [forceRender, setForceRender] = useState(false);
  const [remark, setRemark] = useState("");
  // const [baseUrl, setBaseUrl] = useState("");
  const { allTask, baseUrl, isLoading, currentPage, searchName, fetchAllTask } =
    useTask();


    const fetchTodoDetails = async () => {
      if (!todoId) return;

      setLoading(true);
      try {
        const response = await getApi(
          `${API_ENDPOINTS.TODO_EDIT}?todo_id=${todoId}`
        );

        if (response.status === 200) {
          setTodoDetailsbyId(response.data.todo);
          // setBaseUrl(response.data.base_url);
        } else {
          message.error("Failed to fetch todo details.");
        }
      } catch (error) {
        console.error("Error fetching todo details:", error);
        message.error("Error fetching todo details.");
      } finally {
        setLoading(false);
      }
    };


    useEffect(() => {
    fetchTodoDetails();
  }, [todoId]);

 
  const fetchTaskDetails = useCallback(async () => {
    if (!todoId) return;
  
    setLoading(true);
    try {
      const response = await getApi(API_ENDPOINTS.ASSIGNEDTODODETAILS(todoId));
      console.log("API Response:", response.data);
  
      if (response.data?.assigned_todo_list) {
        setTodoDetails(response.data.assigned_todo_list);
        setUserType(response.data.user_type);
      } else {
        setTodoDetails([]);
      }
    } catch (error) {
      console.error("Error fetching task details:", error);
    } finally {
      setLoading(false);
    }
  }, [todoId]);

 

  useEffect(() => {
    fetchTaskDetails();
  }, [todoId]);

  const handleDelete = useCallback(
    async (todo_id) => {
     
      const idToDelete = todo_id || selectedTask?.todoId;

      if (!idToDelete) return toast.error("No todo_id provided for deletion");

    
      if (userType !== "host") {
        return toast.error("You do not have permission to delete this task.");
      }

      try {
        const response = await postApi(API_ENDPOINTS.TODO_DELETE, {
          todo_id: idToDelete,
        });

        if (response.status !== 200)
          throw new Error(`HTTP error! Status: ${response.status}`);

        toast.success("Task deleted successfully!");
        navigate("/taskview");
      } catch (error) {
        toast.error("Error deleting task. Please try again later.");
      }
    },
    [allTask, fetchAllTask, userType, selectedTask] 
  );

  const handleStatusChange = async (assignId, newStatus, remark = "") => {
    try {
      let requestUrl = `${API_ENDPOINTS.TODO_STATUS_UPDATE_USER}?assign_id=${assignId}&status=${newStatus}`;

    
      if (
        (newStatus === "hold" || newStatus === "cancel") &&
        remark.trim() === ""
      ) {
        message.error("Remark is required for Hold or Cancel.");
        return;
      }

      if (newStatus !== "hold" && newStatus !== "cancel") {
        remark = ""; 
      }

      
      if (newStatus === "complete") {
        const currentDateTime = new Date().toISOString(); 
        requestUrl += `&task_end=${encodeURIComponent(currentDateTime)}`;
      }

      if (remark) {
        requestUrl += `&remark=${encodeURIComponent(remark)}`;
      }

      console.log("Sending Request:", requestUrl);

      const response = await getApi(requestUrl);

      if (response.status === 200) {
        message.success(`Status updated to "${newStatus}" successfully`);


        setTodoDetails((prev) =>
          prev.map((task) =>
            task.id === assignId
              ? {
                  ...task,
                  status: newStatus,
                  remark,
                  task_end:
                    newStatus === "complete"
                      ? new Date().toISOString()
                      : task.task_end,
                }
              : task
          )
        );
      } else {
        message.error("Failed to update status.");
      }
      
    } catch (error) {
      console.error("Error updating status:", error);
      message.error("Failed to update status.");
    }
  };

  const handleAcceptReject = async (assignId, action) => {
    try {
      let requestUrl = `${API_ENDPOINTS.TODO_ACCEPT_REJECT}?assign_id=${assignId}&status=${action}`;

      let remark = "";
      if (action === "reject") {
        remark = prompt("Enter a reason for rejection:");
        if (!remark) {
          message.error("Remark is required to reject.");
          return;
        }
        requestUrl += `&remark=${encodeURIComponent(remark)}`;
      }

      console.log("Sending Request:", requestUrl);

      await getApi(requestUrl);
      message.success(`Task ${action}ed successfully`);
      fetchTaskDetails();
 

     
      setForceRender((prev) => !prev);
     
    } catch (error) {
      console.error("Error updating status:", error);
      message.error("Action failed");
    }
  };

  if (loading) {
    return (
      <section className="w-full h-[100vh] flex justify-center items-center p-10 ">
        <Spin tip="Loading..." size="large" />
      </section>
    );
  }

  const shouldDisplayColumn = (key) => {
    
    return todoDetails.some((task) => task[key] !== null);
  };

  return (
    <>
      <div className="overflow-hidden sm:ml-[250px] ml-[50px]">
        <div className="mt-16 w-full h-[calc(100vh-4rem)] flex-1 overflow-x-hidden p-2 sm:p-6 bg-[#F6F6F6] overflow-y-auto">
          <div className="bg-[#F6F6F6] w-full">
            <h1 className="font-semibold md:text-3xl text-xl sm:mb-7 mb-3">
              Assigned Todo Details
            </h1>
            <div className="flex justify-between flex-col sm:flex-row mb-5">
              <div className="flex justify-between gap-5 w-full">
                <div
                  className="min-h-[48px] min-w-[48px] bg-[#613AEB] hover:bg-amber-400 rounded-4xl flex justify-center items-center cursor-pointer p-4"
                  onClick={() => navigate(-1)}
                >
                  <ArrowLeft size={22} color="white" />
                </div>
                {userType === "host" && (
                <div className="px-4 py-2 flex space-x-2">
              
                  <button
                    onClick={() => {
                      console.log("todoDetailsbyId:", todoDetailsbyId); 

                      let selectedTask = null;

                      if (Array.isArray(todoDetailsbyId)) {
                        selectedTask = todoDetailsbyId.find(
                          (task) => task.id === Number(todoId)
                        );
                      } else if (
                        typeof todoDetailsbyId === "object" &&
                        todoDetailsbyId !== null
                      ) {
                        selectedTask = todoDetailsbyId; 
                      }

                      console.log("Selected Task:", selectedTask); 

                      setSelectedTask(selectedTask);
                      setIsEditModalVisible(true);
                    }}
                    className="bg-[#613AEB] text-white px-3 py-2 rounded-xl text-sm flex items-center hover:bg-amber-400 cursor-pointer transition gap-2"
                  >
                    <Edit size={22} />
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
                            handleDelete(todoId);
                            Swal.fire(
                              "Deleted!",
                              "Your task has been deleted.",
                              "success"
                            );
                          }
                        });
                      }}
                      className="bg-[#bd5252] text-white px-3 py-2 rounded-xl text-sm flex items-center hover:bg-[#000] cursor-pointer transition gap-2"
                    >
                      <Trash2 size={22} />
                    </button>
                 
                </div>
                 )}
              </div>
            </div>

            <TaskDetails todoDetailsbyId={todoDetailsbyId} base_url={baseUrl} />

            <AssignedTasksTable
                     todoDetails={todoDetails}
                    userType={userType}
                    handleStatusChange={handleStatusChange}
                     handleAcceptReject={handleAcceptReject}
                   />

            
          </div>
          {/* EditTaskModel Modal */}
          {isEditModalVisible && (
            <EditTaskModal
              isVisibleEditModal={isEditModalVisible}
              onClose={() => setIsEditModalVisible(false)}
             onSuccess={fetchTodoDetails}
              task={selectedTask}
            />
          )}
        </div>
      </div>
    </>
  );
}






// import { useCallback, useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { Spin, message } from "antd";
// import { getApi, postApi } from "../axios/apiService";
// import API_ENDPOINTS from "../axios/apiEndpoints";
// import { ArrowLeft } from "lucide-react";
// import dayjs from "dayjs";

// import StatusDropdown from "../components/StatusDropdown";
// import moment from "moment";
// import { useTask } from "../ContextApi/TaskContext";
// import { Edit, Trash2 } from "lucide-react";
// import EditTaskModal from "./EditTaskModal";
// import Swal from "sweetalert2";
// import { toast } from "react-toastify";
// import { TaskDetails } from "../components/TaskDetails";
// import { AssignedTasksTable } from "../components/AssignedTasksTable";


// export default function AssignedTodoDetails() {
//   const [isEditModalVisible, setIsEditModalVisible] = useState(false);
//   const [selectedTask, setSelectedTask] = useState(null);
//   const { todoId } = useParams();
//   const [todoDetails, setTodoDetails] = useState([]);
//   const [todoDetailsbyId, setTodoDetailsbyId] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [userType, setUserType] = useState("");
//   const navigate = useNavigate();
//   const [forceRender, setForceRender] = useState(false);
//   const [remark, setRemark] = useState("");

//   const { allTask, baseUrl, isLoading, currentPage, searchName, fetchAllTask } = useTask();

//   const fetchTodoDetails = async () => {
//     if (!todoId) return;

//     setLoading(true);
//     try {
//       const response = await getApi(`${API_ENDPOINTS.TODO_EDIT}?todo_id=${todoId}`);

//       if (response.status === 200) {
//         setTodoDetailsbyId(response.data.todo);
//       } else {
//         message.error("Failed to fetch todo details.");
//       }
//     } catch (error) {
//       console.error("Error fetching todo details:", error);
//       message.error("Error fetching todo details.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchTaskDetails = useCallback(async () => {
//     if (!todoId) return;

//     setLoading(true);
//     try {
//       const response = await getApi(API_ENDPOINTS.ASSIGNEDTODODETAILS(todoId));
//       console.log("API Response:", response.data);

//       if (response.data?.assigned_todo_list) {
//         setTodoDetails(response.data.assigned_todo_list);
//         setUserType(response.data.user_type);
//       } else {
//         setTodoDetails([]);
//       }
//     } catch (error) {
//       console.error("Error fetching task details:", error);
//     } finally {
//       setLoading(false);
//     }
//   }, [todoId]);

//   useEffect(() => {
//     fetchTodoDetails();
//     fetchTaskDetails();
//   }, [todoId]);

//   const handleDelete = useCallback(
//     async (todo_id) => {
//       const idToDelete = todo_id || selectedTask?.todoId;

//       if (!idToDelete) return toast.error("No todo_id provided for deletion");

//       if (userType !== "host") {
//         return toast.error("You do not have permission to delete this task.");
//       }

//       try {
//         const response = await postApi(API_ENDPOINTS.TODO_DELETE, {
//           todo_id: idToDelete,
//         });

//         if (response.status !== 200)
//           throw new Error(`HTTP error! Status: ${response.status}`);

//         toast.success("Task deleted successfully!");
//         navigate("/taskview");
//       } catch (error) {
//         toast.error("Error deleting task. Please try again later.");
//       }
//     },
//     [allTask, fetchAllTask, userType, selectedTask]
//   );

//   const handleStatusChange = async (assignId, newStatus, remark = "") => {
//     try {
//       let requestUrl = `${API_ENDPOINTS.TODO_STATUS_UPDATE_USER}?assign_id=${assignId}&status=${newStatus}`;

//       if ((newStatus === "hold" || newStatus === "cancel") && remark.trim() === "") {
//         message.error("Remark is required for Hold or Cancel.");
//         return;
//       }

//       if (newStatus !== "hold" && newStatus !== "cancel") {
//         remark = "";
//       }

//       if (newStatus === "complete") {
//         const currentDateTime = new Date().toISOString();
//         requestUrl += `&task_end=${encodeURIComponent(currentDateTime)}`;
//       }

//       if (remark) {
//         requestUrl += `&remark=${encodeURIComponent(remark)}`;
//       }

//       console.log("Sending Request:", requestUrl);

//       const response = await getApi(requestUrl);

//       if (response.status === 200) {
//         message.success(`Status updated to "${newStatus}" successfully`);

//         setTodoDetails((prev) =>
//           prev.map((task) =>
//             task.id === assignId
//               ? {
//                   ...task,
//                   status: newStatus,
//                   remark,
//                   task_end: newStatus === "complete" ? new Date().toISOString() : task.task_end,
//                 }
//               : task
//           )
//         );
//       } else {
//         message.error("Failed to update status.");
//       }
//     } catch (error) {
//       console.error("Error updating status:", error);
//       message.error("Failed to update status.");
//     }
//   };

//   const handleAcceptReject = async (assignId, action) => {
//     try {
//       let requestUrl = `${API_ENDPOINTS.TODO_ACCEPT_REJECT}?assign_id=${assignId}&status=${action}`;

//       let remark = "";
//       if (action === "reject") {
//         remark = prompt("Enter a reason for rejection:");
//         if (!remark) {
//           message.error("Remark is required to reject.");
//           return;
//         }
//         requestUrl += `&remark=${encodeURIComponent(remark)}`;
//       }

//       console.log("Sending Request:", requestUrl);

//       await getApi(requestUrl);
//       message.success(`Task ${action}ed successfully`);
//       fetchTaskDetails();
//       setForceRender((prev) => !prev);
//     } catch (error) {
//       console.error("Error updating status:", error);
//       message.error("Action failed");
//     }
//   };

//   if (loading) {
//     return (
//       <section className="w-full h-full flex justify-center items-center p-10">
//         <Spin tip="Loading..." size="large" />
//       </section>
//     );
//   }

//   return (
//     <>
//       <div className="overflow-hidden sm:ml-[250px] ml-[50px]">
//         <div className="mt-16 w-full h-[calc(100vh-4rem)] flex-1 overflow-x-hidden p-2 sm:p-6 bg-[#F6F6F6] overflow-y-auto">
//           <div className="bg-[#F6F6F6] w-full">
//             <h1 className="font-semibold text-3xl sm:mb-7 mb-2">Assigned Todo Details</h1>
//             <div className="flex justify-between flex-col sm:flex-row mb-5">
//               <div className="flex justify-between gap-5 w-full">
//                 <div
//                   className="min-h-[48px] min-w-[48px] bg-[#613AEB] rounded-4xl flex justify-center items-center cursor-pointer p-4"
//                   onClick={() => navigate(-1)}
//                 >
//                   <ArrowLeft size={22} color="white" />
//                 </div>
//                 {userType === "host" && (
//                   <div className="px-4 py-2 flex space-x-2">
//                     <button
//                       onClick={() => {
//                         console.log("todoDetailsbyId:", todoDetailsbyId);

//                         let selectedTask = null;

//                         if (Array.isArray(todoDetailsbyId)) {
//                           selectedTask = todoDetailsbyId.find((task) => task.id === Number(todoId));
//                         } else if (typeof todoDetailsbyId === "object" && todoDetailsbyId !== null) {
//                           selectedTask = todoDetailsbyId;
//                         }

//                         console.log("Selected Task:", selectedTask);

//                         setSelectedTask(selectedTask);
//                         setIsEditModalVisible(true);
//                       }}
//                       className="bg-[#613AEB] text-white px-3 py-2 rounded-xl text-sm flex items-center hover:bg-[#000] cursor-pointer transition gap-2"
//                     >
//                       <Edit size={22} />
//                     </button>
//                     <button
//                       onClick={() => {
//                         Swal.fire({
//                           title: "Are you sure?",
//                           text: "You won't be able to revert this!",
//                           icon: "warning",
//                           showCancelButton: true,
//                           confirmButtonColor: "#d33",
//                           cancelButtonColor: "#3085d6",
//                           confirmButtonText: "Yes, delete it!",
//                         }).then((result) => {
//                           if (result.isConfirmed) {
//                             handleDelete(todoId);
//                             Swal.fire("Deleted!", "Your task has been deleted.", "success");
//                           }
//                         });
//                       }}
//                       className="bg-[#bd5252] text-white px-3 py-2 rounded-xl text-sm flex items-center hover:bg-[#000] cursor-pointer transition gap-2"
//                     >
//                       <Trash2 size={22} />
//                     </button>
//                   </div>
//                 )}
//               </div>
//             </div>

//             <TaskDetails todoDetailsbyId={todoDetailsbyId} />

//             <div className="w-full flex-1 overflow-x-hidden bg-[#F6F6F6] overflow-y-auto text-lg font-medium">
//               <div className="mx-auto w-full">
//                 <div className="w-full bg-white sm:px-6 p-2 sm:py-4 rounded-4xl border shadow">
//                   <h1 className="font-semibold mb-5">Assigned Todo</h1>
//                   {todoDetails.length === 0 ? (
//                     <div className="text-center py-4">No tasks available.</div>
//                   ) : (
//                     <AssignedTasksTable
//                       todoDetails={todoDetails}
//                       userType={userType}
//                       handleStatusChange={handleStatusChange}
//                       handleAcceptReject={handleAcceptReject}
//                     />
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//           {isEditModalVisible && (
//             <EditTaskModal
//               isVisibleEditModal={isEditModalVisible}
//               onClose={() => setIsEditModalVisible(false)}
//               onSuccess={fetchTodoDetails}
//               task={selectedTask}
//             />
//           )}
//         </div>
//       </div>
//     </>
//   );
// }