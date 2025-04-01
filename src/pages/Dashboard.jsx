import React, { useCallback, useContext, useEffect, useState } from "react";
import SwiperSlider from "../components/SwiperSlider";
import ChatComponent from "../components/ChatComponent";
import { Filter } from "lucide-react";
import AllTaskTable from "../components/AllTaskTable";
import EditTaskModal from "./EditTaskModal";
import { useTask } from "../ContextApi/TaskContext";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { ListChecks, CheckCircle2, Clock10, Users } from "lucide-react";
import Pagination from "../components/Pagination";
import { Link } from "react-router-dom";
import { getApi } from "../axios/apiService";
import API_ENDPOINTS from "../axios/apiEndpoints";
export default function Dashboard() {
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [dashbordData, setDashboardData] = useState([]);
  const [upcomingMeetings, setUpcomingMeetings] = useState([]);
  const [upcomingTodos, setUpcomingTodos] = useState([]);
  const {
    searchName,
    handleSearchChange,
    setSelectedDate,
    selectedDate,
    fetchAllTask,
    allTask,
  } = useTask();

  const fetchDashboardData = useCallback(async () => {
    try {
      const response = await getApi(API_ENDPOINTS.DASHBOARD_DATA);

      if (response?.data) {
        setDashboardData(response.data);
        setUpcomingMeetings(response.data.upcoming_meeting || []);
        setUpcomingTodos(response.data.upcoming_todo || []);
      } else {
        console.error("Unexpected API Response:", response);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error("Error fetching dashboard data. Please try again.");
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const [showCalendar, setShowCalendar] = useState(false);
  const handleDateClick = (dateString) => {
    const parts = dateString.split(" "); 
    const day = parseInt(parts[0], 10);
    const monthShort = parts[1];

    // Convert month abbreviation to a numerical value
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const month = months.indexOf(monthShort);

    if (month !== -1) {
      const newDate = new Date();
      newDate.setDate(day);
      newDate.setMonth(month);

      setSelectedDate(newDate);
      fetchAllTask(1, "", newDate.toISOString().split("T")[0]);
    }
  };

  // Function to generate next 10 days from today
  const getLastTenDays = () => {
    const dates = [];
    for (let i = 9; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const formattedDate = date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
      });
      dates.push(formattedDate);
    }
    return dates.reverse();
  };

  const datesArray = getLastTenDays();

  const handleCalendarChange = (date) => {
    setSelectedDate(date);
    setShowCalendar(false); 

    const formattedDate = date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    });

    handleDateClick(formattedDate); 
  };
  return (
    <>
      <div className="overflow-hidden sm:ml-[250px] ml-[50px]">
        <div className="mt-16 w-full h-[calc(100vh-4rem)] flex-1 overflow-x-hidden p-2 sm:p-6 bg-custom-light-blue overflow-y-auto bg-[#F6F6F6]">
          <div className="col-span-12 mb-5">
            {/* Metric Group Two */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 xl:grid-cols-4">
              {/* Metric Item Start */}
              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] flex items-center">
                <div className="flex lg:gap-9 gap-4">
                  <div className="h-[60px] w-[60px] rounded-[50%] bg-[#F4F7FE] flex items-center justify-center">
                    <ListChecks size={30} color="#5552BD" />
                  </div>
                  <div>
                    <div className="text-[#404B52] lg:text-lg text-sm font-medium">
                      Total Tasks
                    </div>
                    <div className="font-bold text-2xl text-[#613AEB]">
                      {dashbordData.total_todo}
                    </div>
                  </div>
                </div>
              </div>
              {/* Metric Item End */}
              {/* Metric Item Start */}
              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] flex items-center">
                <div className="flex lg:gap-9 gap-4">
                  <div className="h-[60px] w-[60px] rounded-[50%] bg-[#F4F7FE] flex items-center justify-center">
                    <CheckCircle2 size={30} color="green" />
                  </div>
                  <div>
                    <div className="text-[#404B52] lg:text-lg text-sm font-medium">
                      Completed Tasks
                    </div>
                    <div className="font-bold text-2xl text-[#613AEB]">
                      {dashbordData.total_todo_complete}
                    </div>
                  </div>
                </div>
              </div>
              {/* Metric Item End */}
              {/* Metric Item Start */}
              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] flex items-center">
                <div className="flex lg:gap-9 gap-4">
                  <div className="h-[60px] w-[60px] rounded-[50%] bg-[#F4F7FE] flex items-center justify-center">
                    <Clock10 size={30} color="red" />
                  </div>
                  <div>
                    <div className="text-[#404B52] lg:text-lg text-sm font-medium">
                      Pending Tasks
                    </div>
                    <div className="font-bold text-2xl text-[#613AEB]">
                      {dashbordData.total_todo_pending}
                    </div>
                  </div>
                </div>
              </div>
              {/* Metric Item End */}
              {/* Metric Item Start */}
              <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] flex items-center">
                <div className="flex lg:gap-9 gap-4">
                  <div className="h-[60px] w-[60px] rounded-[50%] bg-[#F4F7FE] flex items-center justify-center">
                    <Users size={30} color="blue" />
                  </div>
                  <div>
                    <div className="text-[#404B52] lg:text-lg text-sm font-medium">
                      Overdue Task
                    </div>
                    <div className="font-bold text-2xl text-[#613AEB]">
                      {dashbordData.total_todo_overdue}
                    </div>
                  </div>
                </div>
              </div>
              {/* Metric Item End */}
            </div>
            {/* Metric Group Two */}
          </div>

          <div className="grid grid-cols-12 gap-4 md:gap-6">
            <div className="col-span-12 xl:col-span-7">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Upcoming Meetings Section */}
                <div className="rounded-2xl border border-gray-200 bg-white p-4 md:p-8">
                  <h2 className="text-lg font-semibold mb-5">
                    Upcoming Meetings
                  </h2>
                  <SwiperSlider items={upcomingMeetings} type="meeting" />
                </div>

                {/* Upcoming Todos Section */}
                <div className="rounded-2xl border border-gray-200 bg-white p-4 md:p-8">
                  <h2 className="text-lg font-semibold mb-5">Upcoming Todos</h2>
                  <SwiperSlider items={upcomingTodos} type="todo" />
                </div>
              </div>
            </div>

            <div className="col-span-12 xl:col-span-5">
              {/* <!-- ====== Chart Five Start --> */}
              <ChatComponent dashboardData={dashbordData} />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center flex-col lg:flex-row lg:mt-5 my-5">
              <div className="flex items-center gap-5">
                {/* <ul className="text-[#575656] hidden md:flex items-center gap-5">
                  {datesArray.slice(0, 3).map((date, index) => (
                    <li key={index}>
                      <Link
                        href="#"
                        onClick={() => handleDateClick(date)}
                        className={
                          selectedDate instanceof Date &&
                          selectedDate.toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                          }) === date
                            ? "text-[#613AEB] hover:text-amber-400 font-bold"
                            : ""
                        }
                      >
                        {date}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <button
                      onClick={() => setShowCalendar(true)}
                      className="bg-[#613AEB] text-white hover:bg-amber-400 px-4 py-1 rounded-lg cursor-pointer"
                    >
                      More
                    </button>
                  </li>
                </ul> */}

                {/* Mobile View (3 Dates + More Button) */}
                <ul className="text-[#575656] flex items-center gap-5 md:hidden">
                  {datesArray.slice(0, 3).map((date, index) => (
                    <li key={index}>
                      <Link
                        href="#"
                        onClick={() => handleDateClick(date)}
                        className={
                          selectedDate instanceof Date &&
                          selectedDate.toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                          }) === date
                            ? "text-[#613AEB] hover:text-amber-400 font-bold"
                            : ""
                        }
                      >
                        {date}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <button
                      onClick={() => setShowCalendar(true)}
                      className="bg-[#613AEB] text-white hover:bg-amber-400 px-4 py-1 rounded-lg cursor-pointer"
                    >
                      More
                    </button>
                  </li>
                </ul>

                {/* Desktop View (7 Dates) */}
                <ul className="text-[#575656] hidden md:flex items-center gap-5">
                  {datesArray.slice(0, 7).map((date, index) => (
                    <li key={index}>
                      <Link
                        href="#"
                        onClick={() => handleDateClick(date)}
                        className={
                          selectedDate instanceof Date &&
                          selectedDate.toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                          }) === date
                            ? "text-[#613AEB] hover:text-amber-400 font-bold"
                            : ""
                        }
                      >
                        {date}
                      </Link>
                    </li>
                  ))}

                  <li>
                    <button
                      onClick={() => setShowCalendar(true)}
                      className="bg-[#613AEB] text-white hover:bg-amber-400 px-4 py-1 rounded-lg cursor-pointer"
                    >
                      More
                    </button>
                  </li>
                </ul>

                {/* For Desktop (All Dates) */}

                {/* Calendar Modal */}
                {showCalendar && (
                  <div className="absolute top-20 left-1/2 transform -translate-x-1/2 border-2  bg-white p-2 rounded-lg shadow-lg z-10">
                    <div className="!flex w-full">
                      <DatePicker
                        selected={selectedDate}
                        onChange={handleCalendarChange}
                        inline
                      />
                    </div>
                    <button
                      onClick={() => setShowCalendar(false)}
                      className="mt-2 bg-indigo-500 text-white px-4 py-1 rounded-lg w-full cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                )}
              </div>
              <div className="flex gap-5 gap my-5 lg:my-0">
                <input
                  type="text"
                  placeholder="Search"
                  value={searchName}
                  onChange={handleSearchChange}
                  className="bg-white px-4 py-2.5 rounded-4xl border border-[#EAE8E8] outline-none min-w-[150px] sm:min-w-[350px]"
                />
                <div className="min-h-[48px] min-w-[48px] bg-[#613AEB] rounded-4xl flex justify-center items-center">
                  <Filter size={22} color="white" />
                </div>
              </div>
            </div>
            <div className="w-full flex-1 overflow-x-hidden bg-custom-light-blue overflow-y-auto text-lg font-medium">
              <div className="mx-auto w-full">
                <div className="w-full bg-white p-6  rounded-4xl border shadow">
                  <section className="mb-5">
                    <h1 className="font-semibold">Task List</h1>
                  </section>
                  <section className="w-full h-full overflow-auto text-nowrap">
                    <AllTaskTable
                      setIsEditModalVisible={setIsEditModalVisible}
                      setSelectedTask={setSelectedTask}
                      tasks={allTask.filter(
                        (task) => task.created_at === selectedDate
                      )}
                    />
                    <Pagination />
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* EditTaskModel Modal */}
      {isEditModalVisible && (
        <EditTaskModal
          isVisibleEditModal={isEditModalVisible}
          onClose={() => setIsEditModalVisible(false)}
          // onTaskAdded={fetchTasks}
          task={selectedTask}
        />
      )}
    </>
  );
}
