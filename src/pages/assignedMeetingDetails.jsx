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
import EditMeetingModal from "./EditMeetingModal";
import { MeetingDetails } from "../components/MeetingDetails";
import { AssignedMeetingsTable } from "../components/AssignedMeetingsTable";

export default function AssignedMeetingDetails({ isVisibleEditModal }) {
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const { meetingId } = useParams();
  const [selectedTask, setSelectedTask] = useState(null);
  const [meetingDetails, setMeetingDetails] = useState([]);
  const [meetingDetailsbyId, setMeetingDetailsbyId] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userType, setUserType] = useState("");
  const navigate = useNavigate();
  const [forceRender, setForceRender] = useState(false);
  const [remark, setRemark] = useState("");
  const [baseUrl, setBaseUrl] = useState("");

  const fetchEployeeByDetails = async () => {
    if (!meetingId) return;

    setLoading(true);
    try {
      const response = await getApi(
        `${API_ENDPOINTS.MEETING_EDIT}?meeting_id=${meetingId}`
      );

      if (response.status === 200) {
        setMeetingDetailsbyId(response.data.meeting);
        setBaseUrl(response.data.base_url);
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
    fetchEployeeByDetails();
  }, [meetingId]);

  const fetchEployeeDetails = useCallback(async () => {
    if (!meetingId) return;

    setLoading(true);
    try {
      const response = await getApi(API_ENDPOINTS.MEETING_DETAILS(meetingId));
      console.log("API Response:", response.data);

      if (response.data?.assigned_meeting_list) {
        setMeetingDetails(response.data.assigned_meeting_list);
        setUserType(response.data.user_type);
      } else {
        setMeetingDetails([]);
      }
    } catch (error) {
      console.error("Error fetching task details:", error);
    } finally {
      setLoading(false);
    }
  }, [meetingId]);

  useEffect(() => {
    fetchEployeeDetails();
  }, [meetingId]);

  const handleDelete = useCallback(
    async (meeting_id) => {
      const idToDelete = meeting_id || selectedTask?.todoId;

      if (!idToDelete) return toast.error("No todo_id provided for deletion");

      if (userType !== "host") {
        return toast.error("You do not have permission to delete this task.");
      }

      try {
        const response = await postApi(API_ENDPOINTS.MEETING_DELETE, {
          meeting_id: idToDelete,
        });

        if (response.status !== 200)
          throw new Error(`HTTP error! Status: ${response.status}`);

        toast.success("Task deleted successfully!");
        navigate("/taskview");
      } catch (error) {
        toast.error("Error deleting task. Please try again later.");
      }
    },
    [userType, selectedTask]
  );

  const handleStatusChange = async (assignId, newStatus, remark = "") => {
    try {
      let requestUrl = `${API_ENDPOINTS.MEETING_STATUS_UPDATE_USER}?assign_id=${assignId}&status=${newStatus}`;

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

        setMeetingDetails((prev) =>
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

  const handleStatusChangeHost = async (meetingId, newStatus, remark = "") => {
    console.log("Host status change triggered", newStatus, taskId);
    try {
      let requestUrl = `${API_ENDPOINTS.MEETING_STATUS_UPDATE_HOST}?meeting_id=${meetingId}&status=${newStatus}`;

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

      // if (newStatus === "complete") {
      //   const currentDateTime = new Date().toISOString();
      //   requestUrl += `&task_end=${encodeURIComponent(currentDateTime)}`;
      // }

      if (remark) {
        requestUrl += `&remark=${encodeURIComponent(remark)}`;
      }

      console.log("Sending Request:", requestUrl);

      const response = await getApi(requestUrl);

      if (response.status === 200) {
        message.success(`Status updated to "${newStatus}" successfully`);

        // setMeetingDetails((prev) =>
        //   prev.map((task) =>
        //     task.id === meetingId
        //       ? {
        //           ...task,
        //           status: newStatus,
        //           remark,
        //           task_end:
        //             newStatus === "complete"
        //               ? new Date().toISOString()
        //               : task.task_end,
        //         }
        //       : task
        //   )
        // );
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
      let requestUrl = `${API_ENDPOINTS.MEETING_ACCEPT_REJECT}?assign_id=${assignId}&status=${action}`;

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
      message.success(`Meeting ${action}ed successfully`);
      fetchEployeeDetails();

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
    return meetingDetails.some((meeting) => meeting[key] !== null);
  };

  return (
    <>
      <div className="overflow-hidden sm:ml-[250px] ml-[50px]">
        <div className="mt-16 w-full h-[calc(100vh-4rem)] flex-1 overflow-x-hidden p-2 sm:p-6 bg-[#F6F6F6] overflow-y-auto">
          <div className="bg-[#F6F6F6] w-full">
            <h1 className="font-semibold md:text-3xl text-xl sm:mb-7 mb-2">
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
                        console.log("meetingDetailsbyId:", meetingDetailsbyId);

                        let selectedTask = null;

                        if (Array.isArray(meetingDetailsbyId)) {
                          selectedTask = meetingDetailsbyId.find(
                            (task) => task.id === Number(meetingId)
                          );
                        } else if (
                          typeof meetingDetailsbyId === "object" &&
                          meetingDetailsbyId !== null
                        ) {
                          selectedTask = meetingDetailsbyId;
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
                            handleDelete(meetingId);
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

            <MeetingDetails
              meetingDetailsbyId={meetingDetailsbyId}
              base_url={baseUrl}
            />

            <AssignedMeetingsTable
              meetingDetails={meetingDetails}
              userType={userType}
              handleStatusChange={handleStatusChange}
              handleStatusChangeHost={handleStatusChangeHost}
              handleAcceptReject={handleAcceptReject}
            />
          </div>
          {/* EditTaskModel Modal */}
          {/* {isEditModalVisible && (
            <EditTaskModal
              isVisibleEditModal={isEditModalVisible}
              onClose={() => setIsEditModalVisible(false)}
             onSuccess={fetchTodoDetails}
              task={selectedTask}
            />
          )} */}

          {/* EditTaskModel Modal */}
          {isEditModalVisible && (
            <EditMeetingModal
              isVisibleEditModal={isEditModalVisible}
              onClose={() => setIsEditModalVisible(false)}
              // onTaskAdded={fetchTasks}
              meeting={selectedTask}
            />
          )}
        </div>
      </div>
    </>
  );
}
