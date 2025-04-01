import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import Cookies from "js-cookie";
import { getApi, postApi } from "../axios/apiService";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { useDebounce } from "../custom-hooks/useDebounce";

const EmployeeContext = createContext();

export function EmployeeProvider({ children }) {
  const [allEmployee2, setAllEmployee2] = useState([]);
  const [allEmployee, setAllEmployee] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchName, setSearchName] = useState("");
  const token = Cookies.get("token");
 



  const debouncedSearch = useDebounce(searchName, 500);

  useEffect(() => {
    const fetchEmployees2 = async () => {
      setIsLoading(true);
      try {
        const response = await getApi(API_ENDPOINTS.EMPLOYEE_LIST2);
        setAllEmployee2(response.data.emp_list || []);
      } catch (error) {
        toast.error("Failed to fetch employees.");
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      fetchEmployees2();
    }
  }, [token]);

  


  
    const fetchEmployees = async () => {
      setIsLoading(true);
      try {
        const response = await getApi(
          `${API_ENDPOINTS.EMPLOYEE_LIST}?page=${currentPage}&search=${debouncedSearch}`
        );
        setAllEmployee(response.data.employee_list.data || []);
        setCurrentPage(response.data.employee_list.current_page);
        setTotalPages(response.data.employee_list.last_page || 1);
      } catch (error) {
        toast.error("Failed to fetch employees.");
      } finally {
        setIsLoading(false);
      }
    };
  
   
  
 
  

  useEffect(() => {

    const role = Cookies.get("role"); // Retrieve role from cookies
  
    if (token && role === "Admin") {
      fetchEmployees();
    }

    

  }, [token, currentPage, debouncedSearch]);
  // const handleSearchChange = (e) => {
  //   const value = e.target.value;
  //   setSearchName(value);

  //   debounce(() => {
  //     setSearchName(value); 
  //   }, 500)();
  // };
  const handleSearchChange = (e) => {
    setSearchName(e.target.value);
  };

  const handleDelete = async (emp_id) => {
    if (!emp_id) {
      toast.error("No employee ID provided");
      return;
    }

    setAllEmployee((prevEmployees) =>
      prevEmployees.filter((employee) => employee._id !== emp_id)
    );

    try {
      const response = await postApi(API_ENDPOINTS.EMPLOYEE_DELETE, { emp_id });

      if (response.status === 200 || response.success) {
        toast.success("Employee deleted successfully!");
      } else {
        throw new Error("Failed to delete employee");
      }
    } catch (error) {
      toast.error("Error deleting employee. Please try again later.");
    }
  };

  return (
    <EmployeeContext.Provider
      value={{
        allEmployee2,
        allEmployee,
        isLoading,
        handleDelete,
        currentPage,
        setCurrentPage,
        searchName,
        handleSearchChange,
        totalPages,
        fetchEmployees,
      }}
    >
      {children}
    </EmployeeContext.Provider>
  );
}

export function useEmployee() {
  return useContext(EmployeeContext);
}
