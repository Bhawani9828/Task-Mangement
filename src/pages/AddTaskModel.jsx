import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { v4 as uuidv4 } from "uuid";
import TreeSelect from "antd/es/tree-select";
import Flex from "antd/es/flex";
import Radio from "antd/es/radio";
import { useEmployee } from "../ContextApi/EmployeeContext";
import { postApi } from "../axios/apiService";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { useTask } from "../ContextApi/TaskContext";

export default function AddTaskModal({ isVisible, onClose }) {
  const { allEmployee2, isLoading } = useEmployee();
  const { fetchAllTask } = useTask();
  const [imagePriviews, setImagePriviews] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  // Generate UUID only once when component mounts
  const [currentTimestamp, setCurrentTimestamp] = useState(uuidv4());
  const token = Cookies.get("token");
  const [formData, setFormData] = useState({
    userId: Cookies.get("userId") || "",
    assignedTo: [],
    categoryId: "1",
    taskName: "",
    description: "",
    dueDate: "2025-02-18",
    timeReminder: "10:20",
    priority: "High",
    allEmployee: [],
    imageUrls: [],
    isLoading: false,
  });

  // useEffect(() => {
  //   const fetchEmployee = async () => {
  //     setFormData((prev) => ({ ...prev, isLoading: true }));
  //     try {
  //       const response = await getApi(API_ENDPOINTS.EMPLOYEE_LIST);

  //       setFormData((prev) => ({
  //         ...prev,
  //         allEmployee: response.data.employee_list,
  //         isLoading: false,
  //       }));

  //     } catch (error) {
  //       console.error("Error fetching users:", error);
  //       toast.error("Error fetching users. Please try again later.", {
  //         position: "top-right",
  //         autoClose: 2000,
  //       });
  //       setFormData((prev) => ({ ...prev, isLoading: false }));
  //     }
  //   };

  //   fetchEmployee();
  // }, [token]);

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
      taskName,
      description,
      assignedTo,
      categoryId,
      dueDate,
      timeReminder,
      priority,
      imageUrls,
    } = formData;

    if (!token) {
      toast.error("No token found. Please log in first.");
      return;
    }

    if (!taskName || !description || !assignedTo.length) {
      toast.error("Please fill in all required fields.");
      return;
    }
    const assignedToString = assignedTo.map((id) => String(id));
    console.log("Assigned IDs:", assignedTo);

    // Prepare task data
    const taskData = {
      user_id: userId,
      assaign_id: assignedToString,
      category_id: categoryId,
      task_name: taskName,
      description,
      due_date: dueDate,
      time_reminder: timeReminder,
      priority,
      current_timestamp: currentTimestamp,
      image: formData.imageUrls.length > 0 ? formData.imageUrls : [],
    };

    try {
      const response = await postApi(API_ENDPOINTS.TODO_CREATE, taskData);

      if (response.status === 201 || response.status === 200) {
        toast.success("Task added successfully!");

        if (typeof fetchAllTask === "function") {
          fetchAllTask();
        } else {
          console.error("fetchAllTask is not defined.");
        }
        onClose();

        setFormData({
          userId: Cookies.get("userId") || "",
          assignedTo: [],
          categoryId: "1",
          taskName: "",
          description: "",
          dueDate: "2025-02-18",
          timeReminder: "10:20",
          priority: "High",
          allEmployee: [],
          imageUrls: [],
          isLoading: false,
        });

        // setImageFile(null);

        setCurrentTimestamp(uuidv4());
      } else {
        toast.error("Failed to add task. Server error.");
      }
    } catch (error) {
      console.error("Error adding task:", error);
      toast.error("Failed to add task. Please try again.");
    }
  };

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newImageFiles = [...imageFiles];
    const newImagePreviews = [...imagePriviews];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();

      reader.onloadend = () => {
        newImageFiles.push(file);
        newImagePreviews.push(reader.result);

        if (i === files.length - 1) {
          setImageFiles(newImageFiles);
          setImagePriviews(newImagePreviews);
        }
      };

      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = async () => {
    if (!token) {
      toast.error("Authentication token is missing.");
      return;
    }

    if (imageFiles.length === 0) {
      toast.error("No files selected for upload.");
      return;
    }

    const uploadData = new FormData();
    imageFiles.forEach((file) => {
      uploadData.append("image[]", file);
    });
    uploadData.append("current_timestamp", currentTimestamp);

    try {
      const response = await postApi(API_ENDPOINTS.MULTI_IMG, uploadData, true);

      if (response.status === 200 && response.data.status) {
        const uploadedImages = Object.values(response.data.image_url);
        toast.success("Files uploaded successfully!");

        setFormData((prev) => ({
          ...prev,
          imageUrls: [...prev.imageUrls, ...uploadedImages],
        }));
        setImageFiles([]);
        setImagePriviews([]);
      } else {
        toast.error(response.data.message || "File upload failed.");
      }
    } catch (error) {
      console.error("Error uploading files:", error);
      toast.error(
        error.response?.data?.message ||
          "Error uploading files. Please try again."
      );
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center  z-50 p-4 pt-2">
      <div className="bg-white rounded-lg md:p-4 !pt-2 w-full max-w-5xl ">
        <div className="flex justify-between items-center p-2 mb-4 overflow-y-auto  ">
          <h2 className="text-xl font-bold">Add Task</h2>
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
            className="bg-white  rounded-md md:p-3  p-2 "
          >
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Image Upload
              </label>

              <div className="flex items-center gap-2">
                {/* Image input */}
                <input
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700"
                  name="image"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                />
                {/* Upload button within the same row */}
                <button
                  type="button"
                  onClick={handleImageUpload}
                  className="bg-[#613AEB] hover:bg-amber-400 cursor-pointer text-white py-2 px-4 rounded "
                >
                  Upload
                </button>
              </div>
            </div>

            {/* Optional Image Preview */}
            {imagePriviews.length > 0 && (
              <div className="mt-4 flex gap-2">
                {imagePriviews.map((preview, index) => (
                  <img
                    key={index}
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="max-w-[100px] max-h-[100px]"
                  />
                ))}
              </div>
            )}

            {/* Task Name */}
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Task Name
              </label>
              <input
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700"
                name="taskName"
                type="text"
                value={formData.taskName}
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

            {/* Employee Selection */}
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Assign Employee
              </label>
              <TreeSelect
                showSearch
                style={{ width: "100%" }}
                value={formData.assignedTo}
                dropdownStyle={{ maxHeight: 400, overflow: "auto" }}
                placeholder="Select employees"
                allowClear
                multiple
                treeDefaultExpandAll
                onChange={(value) => handleSelectChange(value, "assignedTo")}
                treeData={
                  allEmployee2 && allEmployee2.length > 0
                    ? allEmployee2?.map((emp) => ({
                        value: emp.id,
                        title: emp.name,
                      }))
                    : []
                }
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
                  onChange={(e) =>
                    handleSelectChange(e.target.value, "categoryId")
                  }
                  buttonStyle="solid"
                >
                  <Radio.Button value="1">All</Radio.Button>
                  <Radio.Button value="2">Work</Radio.Button>
                  <Radio.Button value="3">Personal </Radio.Button>
                  <Radio.Button value="4">Birthday </Radio.Button>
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
                className="border rounded w-full py-2 px-3"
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
                className="bg-[#613AEB] hover:bg-amber-400 rounded-4xl text-white font-bold py-2 px-4  cursor-pointer"
              >
                Add Task
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
