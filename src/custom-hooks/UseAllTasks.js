import { useState } from "react";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { getApi } from "../axios/apiService";
import { toast } from "react-toastify";

const UseAllTasks = () => {
  const [allTask, setAllTask] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchAllTask = async () => {
    setIsLoading(true);
    try {
      const response = await getApi(API_ENDPOINTS.TODO_LIST);
      setAllTask(response.data.todo);
      console.log("Todo Data:", JSON.stringify(response.data.todo, null, 2));
    } catch (error) {
      toast.error("Error fetching tasks. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return { allTask, isLoading, fetchAllTask }; 
};

export default UseAllTasks;
