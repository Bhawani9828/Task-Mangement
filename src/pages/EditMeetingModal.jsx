import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useParams, useLocation } from "react-router-dom";
import { TreeSelect, Flex, Radio, Button } from "antd";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { getApi, postApi } from "../axios/apiService";
import moment from "moment";
import { useEmployee } from "../ContextApi/EmployeeContext";

export default function EditMeetingModal({
  isVisibleEditModal,
  onClose,
  onTaskAdded,
  meeting,
}) {
  const { todo_id } = useParams();
  const location = useLocation();
  const taskFromState = location.state?.task;
  const base_url = import.meta.env.base_url;
  const { allEmployee2, isLoading } = useEmployee();
  const [formData, setFormData] = useState({
    userId: Cookies.get("userId") || "",
    assignedTo: [],
    categoryId: "1",
    meetingName: "",
    description: "",
    dueDate: "",
    timeReminder: "",
    priority: "",
    currentTime: "",
    meeting_type: "",
    meeting_url: "",
    meeting_id: meeting?.id || "",
    allEmployee: [],
  });

  useEffect(() => {
    if (meeting) {
      setFormData((prevFormData) => ({
        ...prevFormData,
        meetingName: meeting.meeting_name || "",
        description: meeting.description || "",
        dueDate: meeting.due_date || "",
        timeReminder: meeting.time_reminder
          ? moment(meeting.time_reminder, "hh:mm A").format("HH:mm")
          : "",
        priority: meeting.priority || "",
        meetingType: meeting.meeting_type || "",
        meetingUrl: meeting.meeting_url || "",
        assignedTo: [
          ...new Set([
            ...(prevFormData.assignedTo || []),
            ...(meeting.assaign_id
              ? meeting.assaign_id
                  .filter((user) => user && user.id)
                  .map((user) => user.id)
              : []),
          ]),
        ],
        meeting_id: meeting?.id || "",
      }));
    } else {
      console.log("error");
    }
  }, [meeting]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleRadioChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      categoryId: e.target.value, // Directly update as a single value
    }));
  };

  const handleSelectChange = (value, fieldName) => {
    setFormData((prevState) => ({
      ...prevState,
      [fieldName]: Array.isArray(value) ? value : [],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const {
      userId,
      assignedTo,
      categoryId,
      meetingName,
      description,
      dueDate,
      timeReminder,
      priority,
      currentTime,
      meetingType,
      meetingUrl,
      meeting_id,
    } = formData;

    const currentTimestamp = currentTime || new Date().toISOString();

    if (!meetingName || !description || !assignedTo.length) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const meetingData = {
      user_id: userId,
      meeting_id: meeting_id,
      assaign_id: assignedTo.map(String),
      category_id: categoryId,
      meeting_name: meetingName,
      description: description,
      due_date: dueDate,
      time_reminder: timeReminder,
      priority: priority,
      meeting_type: meetingType,
      meeting_url: meetingUrl,
      current_timestamp: currentTimestamp,
    };

    try {
      const response = await postApi(API_ENDPOINTS.MEETING_UPDATE, meetingData);
      if (response.status === 200 || response.status === 201) {
        toast.success("Meeting updated successfully!");
        onClose();
      } else {
        toast.error("Failed to update Meeting.");
      }
    } catch (error) {
      console.error("Error updating Meeting:", error);
      toast.error("Error updating Meeting. Please try again.");
    }
  };
  console.log(formData.assignedTo, "formData.assignedTo");
  if (!isVisibleEditModal) return null;
  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
        <div className="bg-white rounded-lg p-6 w-full max-w-5xl shadow-lg">
          <div className="flex justify-between items-center mb-4 ">
            <h2 className="text-xl font-bold">Edit Meeting</h2>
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
              {/* Task Name */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Meeting Name
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700"
                  name="meetingName"
                  type="text"
                  value={formData.meetingName}
                  onChange={handleChange}
                />
              </div>

              {/* Description */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Description
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700"
                  name="description"
                  type="text"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              {/* Assign Employee */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Assign Employee
                </label>
                <TreeSelect
                  showSearch
                  style={{ width: "100%" }}
                  value={formData.assignedTo || []} // Ensure default empty array
                  dropdownStyle={{ maxHeight: 400, overflow: "auto" }}
                  placeholder="Select employees"
                  allowClear
                  multiple
                  treeDefaultExpandAll
                  onChange={(value) => handleSelectChange(value, "assignedTo")}
                  treeData={
                    allEmployee2 && allEmployee2.length > 0
                      ? allEmployee2.map((emp) => ({
                          value: emp.id,
                          title: emp.name,
                        }))
                      : []
                  }
                />
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium mb-2">Due Date</h3>
                <select
                  name="meeting_type"
                  id="meeting_type"
                  className="h-12 border rounded-lg bg-[#F4F4F4] w-full"
                  value={formData.meeting_type}
                  onChange={handleChange}
                >
                  <option value="">Select Meeting Type</option>
                  <option value="Google Meet">Google Meet</option>
                  <option value="Zoom">Zoom</option>
                  <option value="Skype">Skype</option>
                  <option value="ClickUp">ClickUp</option>
                  <option value="Microsoft">Microsoft</option>
                  <option value="Teams">Teams</option>
                </select>
              </div>

              <div>
<h2 className="text-[14px] font-semibold mb-3">Meeting URL</h2>
                <input
                  type="text"
                  name="meeting_url"
                  placeholder="Enter URL"
                  className="w-full p-3 border rounded-lg mb-4 bg-[#F4F4F4]"
                  value={formData.meeting_url}
                  onChange={handleChange}
                />
</div>

              {/* Category Selection */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Category
                </label>
                <Flex vertical gap="middle">
                  <Radio.Group
                    value={formData.categoryId}
                    onChange={handleRadioChange}
                    buttonStyle="solid"
                  >
                    <Radio.Button value="1">Work</Radio.Button>
                    <Radio.Button value="2">Personal</Radio.Button>
                    <Radio.Button value="3">Wishlist</Radio.Button>
                    <Radio.Button value="4">Birthday</Radio.Button>
                  </Radio.Group>
                </Flex>
              </div>

              {/* Due Date */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Due Date
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700"
                  name="dueDate"
                  type="date"
                  value={formData.dueDate}
                  onChange={handleChange}
                />
              </div>

              {/* Time Reminder */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Time Reminder
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700"
                  name="timeReminder"
                  type="time"
                  value={formData.timeReminder}
                  onChange={handleChange}
                />
              </div>

              {/* Priority Selection */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Priority
                </label>
                <select
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700"
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              {/* Submit Button */}
              <div className="flex items-center justify-between">
                <button
                  type="submit"
                  className="bg-[#613AEB] hover:bg-amber-400 cursor-pointer text-white font-bold py-2 px-4 rounded-4xl "
                >
                  Update Meeting
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
