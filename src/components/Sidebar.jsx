import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { Button, Modal } from "antd";
import { checkTokenExpiry } from "../custom-hooks/authService";

export default function Sidebar({ role }) {
  const [activeMenuItem, setActiveMenuItem] = useState("Dashboard");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    window.innerWidth < 768
  );
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [countdown, setCountdown] = useState(120);

  const menuItems = [
    { name: "Dashboard", icon: "fi-rr-dashboard", url: "/dashboard" },
    { name: "Task /Todo", icon: "fi-rr-clipboard-list", url: "/taskview" },
    { name: "Meeting", icon: "fi-rr-meeting-alt", url: "/meeting" },
    {
      name: "Notice",
      icon: "fi-rr-bell-notification-social-media",
      url: "/notice",
    },
    { name: "Setting", icon: "fi-rr-settings", url: "/profile" },
    { name: "Category", icon: "fi-rr-dashboard", url: "/category" },
    { name: "Logout", icon: "fi-rr-exit" },
  ];

  if (role === "Admin") {
    menuItems.splice(
      2,
      0,

      { name: "Employee", icon: "fi-rr-employee-man", url: "/employeelist" }
    );
  }

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarCollapsed(true);
      } else {
        setIsSidebarCollapsed(false);
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleMenuItemClick = (name, url) => {
    if (name === "Logout") {
      showModal();
    } else {
      setActiveMenuItem(name);
      if (url) navigate(url);
    }
  };

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleOk = () => {
    setIsModalOpen(false);
    handleLogout();
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  // Function to start the countdown
  const startCountdown = () => {
    let timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleLogout(); // Time finish hone pe logout
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Open modal and start countdown
  const handleSessionExpireWarning = (forceLogout = false) => {
    if (forceLogout) {
      handleLogout();
    } else {
      setIsModalOpen(true);
      startCountdown();
    }
  };

  useEffect(() => {
    const interval = setInterval(() => checkTokenExpiry(handleSessionExpireWarning), 60000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    // Remove cookies properly with explicit domain & path
    Cookies.remove("token", { path: "/", domain: "localhost" });
    Cookies.remove("role", { path: "/", domain: "localhost" });
    Cookies.remove("userId", { path: "/", domain: "localhost" });
    // Cookies.remove("baseUrl", { path: "/", domain: "localhost" });

    localStorage.removeItem("user");

    navigate("/");

    window.location.reload();
  };

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prevState) => !prevState);
  };

  return (
    <div
      id="sidebar"
      className={`h-[100vh] fixed z-10 bg-[#fff] mt-16 transition-all duration-300 rounded-xl shadow-xl  ${
        isSidebarCollapsed ? "w-[50px]" : "w-[250px]"
      }`}
    >
      <div className="pt-[2rem] sm:px-6 h-[70vh] overflow-auto">
        <ul>
          {menuItems.map((item) => (
            <div
              key={item.name}
              className={`menu-item flex items-center gap-4 py-3 px-2 sm:px-5 sm:rounded-xl mb-2 transition duration-200 cursor-pointer   ${
                activeMenuItem === item.name
                  ? "bg-[#613aeb59] shadow-inner rounded-xl"
                  : "hover:bg-[#613aeb59] text-white hover:shadow-inner rounded-xl"
              }`}
              onClick={() => handleMenuItemClick(item.name, item.url)}
            >
              <div
                className={`h-10 w-10 flex justify-center items-center text-2xl rounded-lg p-1 shadow-[5px_5px_10px_#613aebdb,-5px_-5px_10px_#ffffff] ${
                  activeMenuItem === item.name
                    ? "bg-[#613aebdb]"
                    : "bg-[#613aebdb]"
                }`}
              >
                <i className={`${item.icon} flex text-[#fff]`} />
              </div>
              <span
                className={`text-lg font-[600] sidebar-text text-[#4a4a4a] ${
                  isSidebarCollapsed ? "hidden md:block" : "block"
                }`}
              >
                {item.name}
              </span>
            </div>
          ))}
        </ul>

        {/* Sidebar Toggle Button */}
        <div className="w-full bg-[#613aebdb] absolute bottom-15 left-0 flex items-center justify-end p-2 md:hidden">
          <button
            id="toggleSidebar"
            className="w-12 h-12 rounded-full p-2 flex items-center justify-center cursor-pointer shadow-[5px_5px_10px_#613aebdb,-5px_-5px_10px_#ffffff]"
            onClick={toggleSidebar}
          >
            <svg
              stroke="currentColor"
              fill="#fff"
              strokeWidth="0"
              viewBox="0 0 24 24"
              fontSize="18"
              height="18"
              width="18"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path fill="none" d="M0 0h24v24H0V0z" />
              <path d="M15.41 16.59 10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z" />
            </svg>
          </button>
        </div>
      </div>

      <Modal
        open={isModalOpen}
        onCancel={handleCancel}
        footer={null}
        centered
        closable={false}
        width={400}
      >
        <div className="flex flex-col items-center  p-6">
          <button
            className="absolute -top-3 -right-3 w-7 h-7 rounded-full bg-gradient-to-r from-[#613AEB] to-blue-700 text-white font-semibold flex justify-center items-center cursor-pointer"
            onClick={handleCancel}
          >
            X
          </button>
          <h2 className="text-2xl font-bold text-black mb-4">Logout</h2>
          <div className="w-20 h-20 bg-[#613aeb40] p-2 rounded-full flex justify-center items-center mb-4">
            <div className="bg-[#613AEB] rounded-full w-16 h-16 flex justify-center items-center">
              <svg
                stroke="currentColor"
                fill="currentColor"
                strokeWidth={0}
                viewBox="0 0 24 24"
                className="text-white"
                height={32}
                width={32}
                xmlns="http://www.w3.org/2000/svg"
              >
                <path fill="none" d="M0 0h24v24H0z" />
                <path d="m17 7-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />
              </svg>
            </div>
          </div>
          <p className="text-gray-600 font-medium text-center mb-4">
            Are you sure you want to logout?
          </p>
          <button
            className="bg-gradient-to-r from-[#613AEB] to-blue-700 text-white px-6 py-2 rounded-full cursor-pointer"
            onClick={handleOk}
          >
            Yes
          </button>
        </div>
      </Modal>


            {/* Token Expiry Modal */}
            <Modal open={isModalOpen} footer={null} closable={false} centered width={400}>
        <div className="flex flex-col items-center p-6">
          <h2 className="text-2xl font-bold text-black mb-4">Session Expiring</h2>
          <p className="text-gray-600 font-medium text-center mb-4">
            Your session is expiring in <b>{Math.floor(countdown / 60)}:{(countdown % 60).toString().padStart(2, "0")}</b>.
          </p>
          <div className="flex gap-4">
            <Button type="primary" danger onClick={handleLogout}>Logout Now</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
