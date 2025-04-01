import {
  BellPlus,
  CheckCircle2,
  Link2OffIcon,
  NotebookPen,
} from "lucide-react";
import React, { useContext, useEffect, useState } from "react";
import Cookies from "js-cookie";
import { Link } from "react-router-dom";
import { Button, Modal, Avatar, Badge, Spin, Switch } from "antd";
import { CheckOutlined, CloseOutlined, UserOutlined } from "@ant-design/icons";
import moment from "moment";
import Notes from "./Notes";
import { postApi } from "../axios/apiService";
import API_ENDPOINTS from "../axios/apiEndpoints";

export default function Topbar({ notification, user }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const base_url = import.meta.env.VITE_UPLOAD_URL;

  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);

  const handleShowNotes = () => {
    setIsNotesModalOpen(true);
  };

  const handleCloseNotes = () => {
    setIsNotesModalOpen(false);
  };

 

  useEffect(() => {
    const savedNotifications =
      JSON.parse(localStorage.getItem("notifications")) || [];
    setNotifications(savedNotifications);
  }, []);

  useEffect(() => {
    localStorage.setItem("notifications", JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    if (notification) {
      const isDuplicate = notifications.some(
        (item) =>
          item.title === notification.title && item.body === notification.body
      );

      if (!isDuplicate) {
        const newNotification = {
          ...notification,
          id: Date.now(),
          read: false,
        };
        setNotifications((prev) => [newNotification, ...prev]);
        setIsModalOpen(true);
      }
    }
  }, [notification, notifications]);

  const markAsRead = (id) => {
    const updatedNotifications = notifications.map((item) =>
      item.id === id ? { ...item, read: true } : item
    );
    setNotifications(updatedNotifications);
  };

  return (
    <>
      <div className="w-full h-16 py-4 flex justify-between bg-[#613AEB] items-center md:gap-5 shadow-md shadow-[#00000014] fixed z-20">
        <nav className="w-full flex justify-between items-center">
          <ul className="hidden sm:flex items-center text-white gap-2 lg:ms-10 sm:gap-2 px-0 sm:px-0 sm:none ">
            <li className="lg:me-5">
              <Link
                to="/dashboard"
                className="nav-item py-1  sm:pe-1 sm:ps-2 flex items-center gap-1 sm:gap-2 rounded-lg hover:text-[#613AEB] hover:bg-white transition duration-200"
              >
                {/* Responsive Icon Size */}
                <i className="fi-rr-home flex items-center text-lg sm:text-xl" />
                {/* Responsive Text Size */}
                <span className="hidden sm:inline text-sm sm:text-base">
                  Home
                </span>
              </Link>
            </li>
            <li className="lg:me-5">
              <Link
                to="/taskview"
                className="nav-item py-1 sm:px-1   flex items-center gap-1 sm:gap-2 rounded-lg hover:text-[#613AEB] hover:bg-white transition duration-200"
              >
                <i className="fi-rr-list flex items-center text-lg sm:text-xl" />
                <span className="hidden sm:inline text-sm sm:text-base">
                  Task
                </span>
              </Link>
            </li>
            <li className="lg:me-5">
              <Link
                to="/meeting"
                className="nav-item py-1 sm:px-1  flex items-center gap-1 sm:gap-2 rounded-lg hover:text-[#613AEB] hover:bg-white transition duration-200"
              >
                <i className="fi-rr-meeting flex items-center text-lg sm:text-xl" />
                <span className="hidden sm:inline text-sm sm:text-base">
                  Meeting
                </span>
              </Link>
            </li>
            <li className="lg:me-5">
              <Link
                to="/calendar"
                className="nav-item py-1 sm:px-2  flex items-center gap-1 sm:gap-2 rounded-lg hover:text-[#613AEB] hover:bg-white transition duration-200"
              >
                <i className="fi-rr-calendar-day flex items-center text-lg sm:text-xl" />
                <span className="hidden sm:inline text-sm sm:text-base">
                  Calendar
                </span>
              </Link>
            </li>
            <li className="lg:me-5">
              <Link
                to="/profile"
                className="nav-item py-1 sm:pe-3 flex items-center gap-1 sm:gap-2 rounded-lg hover:text-[#613AEB] hover:bg-white transition duration-200"
              >
                <i className="fi-rr-settings flex items-center text-lg sm:text-xl" />
                <span className="hidden sm:inline text-sm sm:text-base">
                  Settings
                </span>
              </Link>
            </li>
          </ul>

          {/* Notification Badge */}
          {/* Notification Badge */}
          <div className="flex items-center gap-5 md:gap-5 sm:gap-3 w-full md:justify-end justify-center">
          
            <div onClick={handleShowNotes} className="cursor-pointer">
              <Badge className="text-indigo-500">
                <Avatar shape="square" size="small md:large">
                  <NotebookPen
                    style={{ fill: "#ffd230", width: 20, height: 20 }}
                    className="md:w-6 md:h-6"
                  />
                </Avatar>
              </Badge>
            </div>
            <div className="h-6 w-[2px] bg-white opacity-50"></div>
            
            <div
              onClick={() => setIsModalOpen(true)}
              className="cursor-pointer"
            >
              <Badge
                className="text-indigo-500"
                count={notifications.filter((n) => !n.read).length}
                overflowCount={10}
              >
                <Avatar shape="square" size="small md:large">
                  <BellPlus
                    
                    style={{ fill: "#ff725f", width: 20, height: 20 }}
                    className="md:w-6 md:h-6"
                  />
                </Avatar>
              </Badge>
            </div>
            <div className="h-6 w-[2px] bg-white opacity-50"></div>
            {/* User Profile */}
            <div className="flex items-center gap-3 mr-4">
              {user?.profile_image ? (
                <Avatar src={`${base_url}/${user.profile_image}`} size={40} />
              ) : (
                <Avatar icon={<UserOutlined />} size={40} />
              )}
              <span className="text-white  capitalize">
                {user?.name ? user.name : "User Name"}
              </span>
            </div>
          </div>
        </nav>
      </div>

      {/*  Notification Modal */}
      <Modal
        title="🔔 NOTIFICATIONS"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        className="custom-modal"
      >
        {notifications.length > 0 ? (
          <div className=" custom-scrollbar space-y-4">
            {notifications.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-lg shadow-md border border-indigo-500 flex justify-between items-center ${
                  item.read ? "bg-indigo-100" : "bg-white"
                }`}
              >
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-[#4F46E5] uppercase">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600 capitalize">
                    {item.body}
                  </p>
                </div>

                <div className="text-xs text-gray-500 text-right me-2 min-w-[120px]">
                  {moment(new Date(item.id)).format("DD-MM-YYYY")} <br />
                  {moment(new Date(item.id)).format("hh:mm A")}
                </div>

                {!item.read && (
                  <Button
                    type="text"
                    icon={
                      <CheckCircle2 size={20} className="!text-green-500" />
                    }
                    onClick={() => markAsRead(item.id)}
                    className="hover:bg-gray-100 p-2 rounded-full"
                  />
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500">No new notifications</p>
        )}
      </Modal>

      {/* Notes Modal */}
      <Notes showModal={isNotesModalOpen} handleClose={handleCloseNotes} />

      <style>
        {`
          .custom-modal .ant-modal-content {
            border-radius: 12px;
            box-shadow: 0px 10px 30px rgba(0, 0, 0, 0.2);
          }
        `}
      </style>
    </>
  );
}
