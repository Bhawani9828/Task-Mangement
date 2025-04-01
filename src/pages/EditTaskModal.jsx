import { useEffect, useRef, useState } from "react";

import Cookies from "js-cookie";
import { v4 as uuidv4 } from "uuid";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useParams, useLocation } from "react-router-dom";
import { TreeSelect, Flex, Radio, Button } from "antd";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { getApi, postApi } from "../axios/apiService";
import moment from "moment";
import { useEmployee } from "../ContextApi/EmployeeContext";
export default function EditTaskModal({
  isVisibleEditModal,
  onClose,
  onTaskAdded,
  task,
  onSuccess,
}) {
  const { todo_id } = useParams();
  const formRef = useRef(null);

  const { todo_id: urlTodoId } = useParams();
  const { allEmployee2, isLoading } = useEmployee();
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [imageUrls, setImageUrls] = useState([]);
  const [baseUrl, setBaseUrl] = useState("");
  const [currentTimestamp, setCurrentTimestamp] = useState(uuidv4());
  const [formData, setFormData] = useState({
    userId: Cookies.get("userId") || "",
    assignedTo: [],
    categoryId: "1",
    taskName: "",
    description: "",
    dueDate: "",
    timeReminder: "",
    priority: "",
    currentTime: "",
    todo_id: task?.id || urlTodoId,
    allEmployee: [],
    todo_image: [],
  });

  useEffect(() => {
    formRef.current = formData;
  }, [formData]);

  useEffect(() => {
    const fetchTaskData = async () => {
      if (!formData.todo_id) return;

      try {
        const response = await getApi(
          `${API_ENDPOINTS.TODO_EDIT}?todo_id=${formData.todo_id}`
        );
        if (response.status === 200) {
          const { base_url, todo } = response.data;
          setBaseUrl(base_url);
          setFormData((prev) => ({
            ...prev,
            taskName: todo.task_name || "",
            description: todo.description || "",
            dueDate: todo.due_date || "",
            timeReminder: todo.time_reminder
              ? moment(todo.time_reminder, "hh:mm A").format("HH:mm")
              : "",
            priority: todo.priority || "",
            assignedTo: todo.assaign_id?.map((user) => user.id) || [],
            todo_id: todo.id || "",
            todo_image: todo.todo_image
              ? todo.todo_image.map((img) => img.id)
              : [],
          }));
          setImageUrls(
            todo.todo_image
              ? todo.todo_image.map((img) => ({
                  id: img.id,
                  url: `${base_url}/${img.image}`,
                }))
              : []
          );
        }
      } catch (error) {
        toast.error("Error fetching task data.");
      }
    };

    fetchTaskData();
  }, [task?.id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleDeleteImage = async (imageId) => {
    e.preventDefault();
    setFormData({ ...formRef.current });

    if (!imageId) {
      toast.error("Invalid image ID.");
      return;
    }

    try {
      console.log("Sending DELETE request for image_id:", imageId);

      const response = await postApi(API_ENDPOINTS.DELETE_IMAGE, {
        image_id: imageId,
      });

      console.log("Delete API Response:", response);

      if (response?.status === 200 && response?.data?.status) {
        toast.success(response?.data?.message);

        setImageUrls((prevImages) =>
          prevImages.filter((img) => img.id !== imageId)
        );

        setFormData((prev) => ({
          ...prev,
          todo_image: prev.todo_image.filter((id) => id !== imageId),
        }));
      } else {
        toast.error(response?.data?.message || "Failed to delete image.");
      }
    } catch (error) {
      console.error("Error deleting image:", error);
      toast.error("Error deleting image. Please try again.");
    }
  };

  useEffect(() => {
    const fetchImages = async () => {
      if (!task || !task.current_timestamp) return;

      try {
        const response = await getApi(
          `${API_ENDPOINTS.TODO_EDIT}?todo_id=${todo_id}`
        );

        if (response.status === 200) {
          setImageUrls(response.data.images);
        } else {
          toast.error("Failed to fetch images.");
        }
      } catch (error) {
        console.error("Error fetching images:", error);
        toast.error("Error fetching images.");
      }
    };

    fetchImages();
  }, [task]);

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
      taskName,
      description,
      dueDate,
      timeReminder,
      priority,
      currentTime,
      todo_id,
    } = formData;

    const currentTimestamp = currentTime || new Date().toISOString();

    if (!taskName || !description || !assignedTo.length) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const taskData = {
      user_id: userId,
      todo_id: todo_id,
      assaign_id: assignedTo,
      category_id: categoryId,
      task_name: taskName,
      description: description,
      due_date: dueDate,
      time_reminder: timeReminder,
      priority: priority,
      current_timestamp: currentTimestamp,
    };

    try {
      const response = await postApi(API_ENDPOINTS.TODO_UPDATE, taskData);

      if (response.status === 200 || response.status === 201) {
        toast.success("Task updated successfully!");
        onClose();
        if (onSuccess) {
          onSuccess();
        }
      } else {
        toast.error("Failed to update task.");
      }
    } catch (error) {
      console.error("Error updating task:", error);
      toast.error("Error updating task. Please try again.");
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const newImageFiles = [];
    const newImagePreviews = [];

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newImageFiles.push(file);
        newImagePreviews.push(reader.result);

        if (newImageFiles.length === files.length) {
          setImageFiles((prev) => [...prev, ...newImageFiles]);
          setImagePreviews((prev) => [...prev, ...newImagePreviews]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async () => {
    if (imageFiles.length === 0) {
      toast.error("No files selected for upload.");
      return;
    }

    const uploadData = new FormData();
    imageFiles.forEach((file) => {
      uploadData.append("image[]", file);
    });
    uploadData.append("current_timestamp", currentTimestamp);
    uploadData.append("todo_id", formData.todo_id);

    try {
      const response = await postApi(API_ENDPOINTS.MULTI_IMG, uploadData, true);

      if (response?.data?.status) {
        const uploadedImages = Object.entries(response.data.image_url).map(
          ([id, url]) => ({
            id,
            url,
          })
        );

        toast.success("Files uploaded successfully!");

        setImageUrls((prev) => {
          const existingUrls = new Set(prev.map((img) => img.url));
          const newUniqueImages = uploadedImages.filter(
            (img) => !existingUrls.has(img.url)
          );
          return [...prev, ...newUniqueImages];
        });

        setFormData((prev) => ({
          ...prev,
          todo_image: [
            ...new Set([
              ...prev.todo_image,
              ...uploadedImages.map((img) => img.id),
            ]),
          ],
        }));

        setImageFiles([]);
        setImagePreviews([]);
      } else {
        toast.error(response.data.message || "Failed to upload images.");
      }
    } catch (error) {
      toast.error("Error uploading files. Please try again.");
    }
  };

  console.log(formData.assignedTo, "formData.assignedTo");
  if (!isVisibleEditModal) return null;
  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center  z-50 p-4 pt-2">
        <div className="bg-white rounded-lg md:p-4 !pt-2 w-full max-w-5xl  ">
          <div className="flex justify-between items-center mb-4 overflow-y-auto  ">
            <h2 className="text-xl font-bold">Edit Task</h2>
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
              {/* Task images */}

              <div className="mb-4">
                <label>Task Images</label>
                <div className="flex space-x-2">
                  {imageUrls.map((img) => (
                    <div key={img.id} className="relative group">
                      <img
                        src={img.url}
                        alt="Task"
                        className="w-16 h-16 object-cover rounded border"
                        loading="lazy"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteImage(img.id)}
                        className="absolute -top-2 -right-2 bg-red-500 cursor-pointer z-20 text-white text-xs p-1 rounded-full opacity-0 group-hover:opacity-100"
                      >
                        ✖
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Task img upload */}
              <div className="mb-4 ">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Task Images Add
                </label>

                <div className="flex items-center gap-2">
                  <input
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700"
                    name="taskName"
                    type="file"
                    maltiple
                    accept="image/*"
                    onChange={handleFileChange}
                  />

                  <button
                    type="button"
                    onClick={handleImageUpload}
                    className="bg-[#613AEB] text-white py-2 px-4 rounded hover:bg-blue-700 cursor-pointer"
                  >
                    Upload
                  </button>
                </div>
              </div>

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

              {/* Assign Employee */}
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Assign Employee
                </label>
                <TreeSelect
                  showSearch
                  style={{ width: "100%" }}
                  value={formData.assignedTo || []}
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
                  className="bg-[#17BEBB] hover:bg-[#E4572E] text-white font-bold py-2 px-4 rounded cursor-pointer"
                >
                  Update Task
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
