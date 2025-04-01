import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { toast } from "react-toastify";
import { getApi, postApi } from "../axios/apiService";
import API_ENDPOINTS from "../axios/apiEndpoints";

const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const [allTask, setAllTask] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchName, setSearchName] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());

  const baseUrl = useRef("");

  const fetchAllTask = useCallback(async (page = 1, search = "", date = "") => {
    setIsLoading(true);
    try {
      const response = await getApi(
        `${API_ENDPOINTS.TODO_LIST}?page=${page}&search=${search}&search_date=${date}`
      );

      if (response.data.status) {
        setAllTask(response.data.todo.data);
        setCurrentPage(response.data.todo.current_page);
        setTotalPages(response.data.todo.last_page || 1);
        baseUrl.current = response.data.base_url;
      } else {
        toast.error(response.data.message || "Error fetching tasks.");
      }
    } catch (error) {
      toast.error("Error fetching tasks. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllTask(currentPage, searchName);
  }, [currentPage, searchName, fetchAllTask]);

  const handleSearchChange = useCallback((e) => {
    setSearchName(e.target.value);
  }, []);

  const handleDelete = useCallback(
    async (todo_id) => {
      if (!todo_id) return toast.error("No todo_id provided for deletion");

      try {
        setAllTask((prevTasks) =>
          prevTasks.filter((task) => task.id !== todo_id)
        );

        const response = await postApi(API_ENDPOINTS.TODO_DELETE, { todo_id });

        if (response.status !== 200)
          throw new Error(`HTTP error! Status: ${response.status}`);

        toast.success("Task deleted successfully!");

        if (allTask.length === 1 && currentPage > 1) {
          setCurrentPage((prevPage) => prevPage - 1);
        } else {
          fetchAllTask(currentPage);
        }
      } catch (error) {
        toast.error("Error deleting task. Please try again later.");
      }
    },
    [allTask, currentPage, fetchAllTask]
  );

  return (
    <TaskContext.Provider
      value={{
        allTask,
        isLoading,
        fetchAllTask,
        handleDelete,
        baseUrl: baseUrl.current,
        currentPage,
        setCurrentPage,
        setSelectedDate,
        selectedDate,
        searchName,
        totalPages,
        handleSearchChange,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTask = () => {
  return useContext(TaskContext);
};
