import { useState } from "react";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { TreeSelect } from "antd";
import { v4 as uuidv4 } from "uuid";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { postApi } from "../axios/apiService";
import { useEmployee } from "../ContextApi/EmployeeContext";

export default function AddMeetingmodal({
  isVisible,
  onClose,
  onMeetingAdded,
}) {
  const [currentTimestamp, setCurrentTimestamp] = useState(uuidv4());
  const token = Cookies.get("token");
  const { allEmployee2, isLoading } = useEmployee();
  const [formData, setFormData] = useState({
    userId: Cookies.get("userId") || "",
    assignedTo: [],
    categoryId: "1",
    meetingName: "",
    description: "",
    dueDate: "2025-02-18",
    timeReminder: "10:20",
    priority: "High",
    meeting_type: "",
    meeting_url: "",
    allEmployee: [],

    isLoading: false,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (value, key) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const {
      userId,
      meetingName,
      description,
      assignedTo,
      categoryId,
      dueDate,
      timeReminder,
      priority,
      meeting_url,
      meeting_type,
    } = formData;

    if (!token) {
      toast.error("No token found. Please log in first.");
      return;
    }

    if (!meetingName || !description || !assignedTo.length) {
      toast.error("Please fill in all required fields.");
      return;
    }

    console.log("Assigned IDs:", assignedTo);

    // Prepare task data
    const meetingData = {
      user_id: userId,
      assaign_id: assignedTo.map(String),
      category_id: categoryId,
      meeting_name: meetingName,
      description,
      due_date: dueDate,
      time_reminder: timeReminder,
      priority,
      meeting_url,
      meeting_type,
      current_timestamp: currentTimestamp,
    };

    try {
      const response = await postApi(API_ENDPOINTS.MEETING_CREATE, meetingData);

      if (response.status === 201 || response.status === 200) {
        toast.success("Meeting added successfully!");
        onClose();
        // Reset form but keep the same currentTimestamp
        setFormData({
          userId: Cookies.get("userId") || "",
          assignedTo: [],
          categoryId: "1",
          meetingName: "",
          description: "",
          dueDate: "2025-02-18",
          timeReminder: "10:20",
          priority: "High",
          allEmployee: [],
          meeting_url: "",
          meeting_type: "",
          isLoading: false,
        });

        // Generate a new UUID for the next task
        setCurrentTimestamp(uuidv4());
        if (onMeetingAdded) {
          await onMeetingAdded();
        }
      } else {
        toast.error("Failed to add Meeting. Server error.");
      }
    } catch (error) {
      console.error("Error adding task:", error);
      toast.error("Failed to add Meeting. Please try again.");
    }
  };
  if (!isVisible) return null;
  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
        <div className="bg-white rounded-lg md:p-6 p-2 w-full max-w-5xl shadow-lg">
          <div className="flex justify-between items-center mb-4 ">
            <h2 className="text-xl font-bold">Create Meeting</h2>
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
              <div>
                <h2 className="text-[14px] font-semibold mb-3">Meeting Name</h2>
                <input
                  type="text"
                  name="meetingName"
                  placeholder="Enter Name"
                  className="w-full p-3 border rounded-lg mb-4 bg-[#F4F4F4]"
                  value={formData.meetingName}
                  onChange={handleChange}
                />
                <h3 className="text-sm font-medium mb-2">Description</h3>
                <textarea
                  name="description"
                  placeholder="Type Something..."
                  className="w-full p-3 border rounded-lg mb-4 bg-[#F4F4F4]"
                  value={formData.description}
                  onChange={handleChange}
                />

                <h3 className="text-sm font-medium mb-2">Priority</h3>
                <div className="flex gap-2 mb-4">
                  {["High", "Medium", "Low"].map((level) => {
                    const bgColor =
                      level === "High"
                        ? "bg-red-500"
                        : level === "Medium"
                        ? "bg-yellow-500"
                        : "bg-green-500";

                    return (
                      <button
                        key={level}
                        type="button"
                        className={`px-4 py-2 border rounded-lg ${
                          formData.priority === level
                            ? `${bgColor} text-white`
                            : "bg-gray-200 text-black"
                        }`}
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, priority: level }))
                        }
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-4 mb-4">
                  <div className="w-1/2">
                    <h3 className="text-sm font-medium mb-2">Due Date</h3>
                    <input
                      type="date"
                      name="dueDate"
                      className="w-full p-3 border rounded-lg bg-[#F4F4F4]"
                      value={formData.dueDate}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="w-1/2">
                    <h3 className="text-sm font-medium mb-2">
                      Time &amp; Reminder
                    </h3>
                    <input
                      type="time"
                      name="timeReminder"
                      className="w-full p-3 border rounded-lg bg-[#F4F4F4]"
                      value={formData.timeReminder}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="flex gap-4 mb-4">
                  {/* Meeting Type */}
                  <div className="w-1/2">
                    <h3 className="text-sm font-medium mb-2">Due Date</h3>
                    <select
                      name="meeting_type"
                      id="meeting_type"
                      className="h-12 border rounded-lg bg-[#F4F4F4] w-full"
                      value={formData.meeting_type}
                      onChange={handleChange}
                    >
                      <option value=""> Meeting Type</option>
                      <option value="Google Meet">Google Meet</option>
                      <option value="Zoom">Zoom</option>
                      <option value="Skype">Skype</option>
                      <option value="ClickUp">ClickUp</option>
                      <option value="Microsoft">Microsoft</option>
                      <option value="Teams">Teams</option>
                    </select>
                  </div>

                  {/* Assignee To */}
                  <div className="w-1/2 ">
                    <h3 className="text-sm font-medium mb-2">Assignee To</h3>
                    <TreeSelect
                      showSearch
                      style={{ width: "100%" }}
                      value={formData.assignedTo}
                      dropdownStyle={{ maxHeight: 400, overflow: "auto" }}
                      placeholder="Select employees"
                      allowClear
                      multiple
                      treeDefaultExpandAll
                      onChange={(value) =>
                        handleSelectChange(value.map(Number), "assignedTo")
                      }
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
                </div>
                <div>
                  <h2 className="text-[14px] font-semibold mb-3">
                    Meeting URL
                  </h2>
                  <input
                    type="text"
                    name="meeting_url"
                    placeholder="Enter URL"
                    className="w-full p-3 border rounded-lg mb-4 bg-[#F4F4F4]"
                    value={formData.meeting_url}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button className="py-[10px] px-[20px] mt-4 bg-[#613AEB] hover:bg-amber-400 cursor-pointer text-white rounded-4xl">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
