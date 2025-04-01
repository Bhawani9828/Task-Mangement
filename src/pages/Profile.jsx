import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { getApi, postApi } from "../axios/apiService";
import { CheckOutlined, CloseOutlined, LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import { message, Switch, Upload } from "antd";
import { Edit, Eye, EyeOff, Info } from "lucide-react";

const getBase64 = (img, callback) => {
  const reader = new FileReader();
  reader.addEventListener("load", () => callback(reader.result));
  reader.readAsDataURL(img);
};
const beforeUpload = (file) => {
  const isJpgOrPng = file.type === "image/jpeg" || file.type === "image/png";
  if (!isJpgOrPng) {
    message.error("You can only upload JPG/PNG file!");
  }
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isLt2M) {
    message.error("Image must smaller than 2MB!");
  }
  return isJpgOrPng && isLt2M;
};
export default function Profile() {
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [profile, setProfile] = useState({});
  const [baseUrl, setBaseUrl] = useState("");
  const user_id = Cookies.get("userId");
  // Cookies.set("baseUrl", baseUrl, { expires: 7 });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordnew, setShowPasswordnew] = useState(false);
  const [showPasswordcon, setShowPasswordcon] = useState(false);
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [passwords, setPasswords] = useState({
    user_id: user_id,
    current_password: "",
    password: "",
    password_confirmation: "",
  });
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const response = await getApi(API_ENDPOINTS.USER_PROFILE(user_id));
      if (response.data) {
        setProfile(response.data.profile_data || {});
        setBaseUrl(response.data.base_url);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Error fetching profile.");
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch initial notification status when the component mounts
  const fetchNotificationStatus = async () => {
    try {
      const response = await getApi(API_ENDPOINTS.NOTIFICATION_STATUS_ON_OFF);
      if (response?.data?.status !== undefined) {
        setNotificationEnabled(response.data.status); 
      }
    } catch (error) {
      console.error("Error fetching notification status:", error);
      toast.error("Error fetching notification status.");
    }
  };

  useEffect(() => {
    fetchNotificationStatus();
  }, []);

  // Toggle notification status
  const handleToggleNotification = async (checked) => {
    setNotificationEnabled(checked); 

    try {
      const response = await getApi(API_ENDPOINTS.NOTIFICATION_ON_OFF);
      console.log("Notification Status Updated:", response.data);
      
    toast.success(checked ? "Notifications Enabled" : "Notifications Disabled");
    } catch (error) {
      console.error("Error updating notification status:", error);
      toast.error("Failed to update notification status.");
      setNotificationEnabled(!checked); 
    }
  };

  const handleInputChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleImageChange = (info) => {
    if (info.file.status === "uploading") {
      setLoading(true);
      return;
    }

    if (info.file.status === "done") {
      getBase64(info.file.originFileObj, (imageUrl) => {
        setProfile({
          ...profile,
          profile_image: info.file.originFileObj,
          previewImage: imageUrl,
        });
        setLoading(false);
      });
    }
  };

  // Toggle Password Visibility 1
  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };
  const togglePasswordVisibilitynew = () => {
    setShowPasswordnew((prev) => !prev);
  };
  const togglePasswordVisibilitycon = () => {
    setShowPasswordcon((prev) => !prev);
  };

  const updateProfile = async () => {
    try {
      const formData = new FormData();
      formData.append("user_id", user_id);
      formData.append("name", profile.name);
      formData.append("address", profile.address);
      formData.append("dob", profile.dob);
      formData.append("married_status", profile.married_status);

      if (profile.profile_image instanceof File) {
        // Ensure it's a File object
        formData.append("profile_image", profile.profile_image);
      }

      const response = await postApi(API_ENDPOINTS.USER_UPDATE, formData, true);
      console.log("Profile updated successfully:", response.data);
      toast.success("Profile updated successfully!");
      // **Update local storage with new profile data**

      localStorage.setItem("user", JSON.stringify(response.data.profile_data), {
        expires: 7,
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile.");
    }
  };

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const resetPassword = async () => {
    if (passwords.new !== passwords.confirm) {
      toast.error("New passwords do not match.");
      return;
    }
    try {
      const response = await postApi(
        API_ENDPOINTS.USER_RESETPASSWORD,
        passwords
      );
      console.log("Password changed successfully:", response.data);

      toast.success("Password changed successfully!");
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error resetting password:", error);
      toast.error("Failed to reset password.");
    }
  };

  const uploadButton = (
    <button
      style={{
        border: 0,
        background: "none",
      }}
      type="button"
    >
      {loading ? <LoadingOutlined /> : <PlusOutlined />}
      <div
        style={{
          marginTop: 8,
        }}
      >
        Upload
      </div>
    </button>
  );

  return (
    <div className="sm:ml-[250px] ml-[50px] overflow-hidden profile bg-gradient-to-r from-[#FFFFFF] to-[#F0F4FF]">
      <div className="mt-16 w-full h-[calc(100vh-4rem)] flex-1 overflow-x-hidden md:p-6 p-3 bg-[#F6F6F6]">
        <div className="mx-auto w-full space-y-7">
          {/* Profile Section */}
          <section className="w-full md:p-7 p-3 bg-white rounded-lg shadow-md flex justify-between items-center">
            <div className="flex items-center gap-5">
              <div className="relative">
                <Upload
                  name="avatar"
                  listType="picture-card"
                  className="avatar-uploader"
                  showUploadList={false}
                  beforeUpload={beforeUpload}
                  onChange={handleImageChange}
                  customRequest={({ file, onSuccess }) => {
                    setTimeout(() => {
                      onSuccess("ok");
                    }, 0);
                  }}
                >
                 
                  {profile.previewImage ? (
                    <img
                      src={profile.previewImage}
                      alt="avatar"
                      style={{ width: "100%" }}
                     
                    />
                  ) : profile.profile_image ? (
                    <img
                      src={`${baseUrl}/${profile.profile_image}`}
                      alt="avatar"
                      style={{ width: "100%", height:"100%", overflow:"hidden"  }}
                      
                    />
                  ) : (
                    uploadButton
                  )}
                </Upload>
              </div>
              <div>
                <span className="block md:text-xl text-sm font-semibold">
                  {profile.name || "User Name"}
                </span>
                <span className="md:text-base text-[10px] block text-gray-600">
                  {profile.email || "email@example.com"}
                </span>
              </div>
            </div>
          </section>

          {/* Personal Details */}
          <section className="md:p-7 p-3 bg-white rounded-lg shadow-md">
            <h1 className="text-xl font-semibold">Personal Details</h1>
            <form>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-5">
                <div>
                  <div className="flex ">
                    <label className="block text-sm font-medium me-2">
                      Username
                    </label>
                    <Info width={16} />
                  </div>
                  <input
                    type="text"
                    name="name"
                    value={profile.name || ""}
                    onChange={handleInputChange}
                    className=" p-2 border px-3 py-2.5 mt-2 pr-5 text-sm outline-none w-full rounded-md focus:border-custom-blue bg-gray-100"
                  />
                </div>
                <div>
                  <div className="flex ">
                    <label className="block text-sm font-medium me-2">
                      Address
                    </label>
                    <Info width={16} />
                  </div>
                  <input
                    type="text"
                    name="address"
                    value={profile.address || ""}
                    onChange={handleInputChange}
                    className="w-full  border rounded-md   px-3 py-2.5 mt-2 pr-5 text-sm outline-none  focus:border-custom-blue bg-gray-100"
                  />
                </div>
                <div>
                  <div className="flex ">
                    <label className="block text-sm font-medium me-2">
                      Date of Birth
                    </label>
                    <Info width={16} />
                  </div>
                  <input
                    type="date"
                    name="dob"
                    value={profile.dob || ""}
                    onChange={handleInputChange}
                    className="border px-3 py-2.5 mt-2 pr-5 text-sm outline-none w-full rounded-md focus:border-custom-blue bg-gray-100"
                  />
                </div>
                <div>
                  <div className="flex ">
                    <label className="block text-sm font-medium mb-3 me-2">
                      Married Status
                    </label>
                    <Info width={16} />
                  </div>
                  <select
                    name="married_status"
                    id="married_status"
                    className="p-2 border rounded-lg bg-[#F4F4F4] w-full"
                    value={String(profile.married_status || "")}
                    onChange={handleInputChange}
                  >
                    <option value="married">Married</option>
                    <option value="unmarried">Unmarried</option>
                  </select>
                </div>

                <div>
                  <div className="flex ">
                    <label className="block text-sm font-medium me-2">
                    Email
                    </label>
                    <Info width={16} />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={profile.email || ""}
                    onChange={handleInputChange}
                    className="border px-3 py-2.5 mt-2 pr-5 text-sm outline-none w-full rounded-md focus:border-custom-blue bg-gray-100"
                    disabled
                  />
                </div>

             
                <div>
                  <div className="flex ">
                    <label className="block text-sm font-medium me-2">
                    Role
                    </label>
                    <Info width={16} />
                  </div>
                  <input
                    type="role"
                    name="role"
                    value={profile.role || ""}
                    onChange={handleInputChange}
                    className="border px-3 py-2.5 mt-2 pr-5 text-sm outline-none w-full rounded-md focus:border-custom-blue bg-gray-100"
                  />
                </div>
                <div>
                  <div className="flex ">
                    <label className="block text-sm font-medium me-2">
                    Mobile
                    </label>
                    <Info width={16} />
                  </div>
                  <input
                    type="number"
                    name="mobile"
                    value={profile.mobile || ""}
                    onChange={handleInputChange}
                    className="border px-3 py-2.5 mt-2 pr-5 text-sm outline-none w-full rounded-md focus:border-custom-blue bg-gray-100"
                    disabled
                  />
                </div>

                <div>
                  <div className="flex ">
                    <label className="block text-sm font-medium me-2">
                    Designation
                    </label>
                    <Info width={16} />
                  </div>
                  <input
                    type="text"
                    name="designation"
                    value={profile.designation || ""}
                    onChange={handleInputChange}
                    className="border px-3 py-2.5 mt-2 pr-5 text-sm outline-none w-full rounded-md focus:border-custom-blue bg-gray-100"
                  />
                </div>
                <div>
                  <div className="flex ">
                    <label className="block text-sm font-medium me-2">
                    Status
                    </label>
                    <Info width={16} />
                  </div>
                  <input
                    type="text"
                    name="status"
                    value={profile.status || ""}
                    onChange={handleInputChange}
                    className="border px-3 py-2.5 mt-2 pr-5 text-sm outline-none w-full rounded-md focus:border-custom-blue bg-gray-100"
                    disabled
                  />
                </div>
              </div>
         
            </form>
            <div className="flex justify-end md:mt-6 mt-3">
            <button
              onClick={updateProfile}
              className="py-[10px] px-[20px]  text-white rounded-4xl cursor-pointer bg-indigo-600 hover:bg-amber-400 hover:!to-indigo-700"
            >
              Save
            </button>
          </div>
          </section>
          {/* notification on off  */}

          <section className="w-full p-4 md:p-7 bg-[#c8baf8] border border-[#D7EEFF] rounded-lg">
      <div className="flex justify-between items-center">
        <h1 className="md:text-xl font-semibold">Notification Settings</h1>
        <Switch
          checked={notificationEnabled}
          onChange={handleToggleNotification}
          checkedChildren={<CheckOutlined size={32} />}
          unCheckedChildren={<CloseOutlined size={32} />}
        />
      </div>
    </section>

          {/* Change Password */}
          <section className="w-full p-4 md:p-7 bg-[#ECF7FF] border border-[#D7EEFF] rounded-lg">
            <div className="flex justify-between items-center">
              <h1 className="md:text-xl font-semibold">Change Password</h1>

              <button
                onClick={() => setIsModalOpen(true)}
                className="flex justify-center items-center cursor-pointer gap-2 border border-[#B4D2E8] px-2 py-1 bg-custom-white text-[#96A7B4] rounded-md"
              >
                <Edit size={14} /> Edit
              </button>
            </div>
          </section>

          {/* Modal for Reset Password */}
          {isModalOpen && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
              <div
                className=" rounded-lg p-6 w-full max-w-5xl shadow-lg"
                style={{
                  background:
                    "linear-gradient(315deg, rgb(255, 214, 109) 0%, rgb(91, 86, 226) 74%)",
                  color: "white",
                }}
              >
                <div className="flex justify-between items-center mb-4 ">
                  <h2 className="text-xl font-bold">Reset Password</h2>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="text-gray-500 hover:text-white cursor-pointer"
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

                <div className="relative">
                  <label className="block text-sm font-medium">
                    Current Password
                  </label>
                  <input
                    name="current_password"
                    onChange={handlePasswordChange}
                    type={showPassword ? "text" : "password"}
                    className="w-full p-2 border rounded-md mb-3"
                  />

                  <span
                    className="absolute right-3 top-7.5 text-indigo-800 cursor-pointer"
                    onClick={togglePasswordVisibility}
                  >
                    {showPassword ? <EyeOff width={22} /> : <Eye width={22} />}
                  </span>
                </div>

                <div className="relative">
                  <label className="block text-sm font-medium">
                    New Password
                  </label>
                  <input
                    type={showPasswordnew ? "text" : "password"}
                    name="password"
                    onChange={handlePasswordChange}
                    className="w-full p-2 border rounded-md mb-3"
                  />

                  <span
                    className="absolute right-3 top-7.5 text-indigo-800 cursor-pointer"
                    onClick={togglePasswordVisibilitynew}
                  >
                    {showPasswordnew ? (
                      <EyeOff width={22} />
                    ) : (
                      <Eye width={22} />
                    )}
                  </span>
                </div>

                <div className="relative">
                  <label className="block text-sm font-medium">
                    Confirm Password
                  </label>
                  <input
                    type={showPasswordcon ? "text" : "password"}
                    name="password_confirmation"
                    onChange={handlePasswordChange}
                    className="w-full p-2 border rounded-md mb-4"
                  />

                  <span
                    className="absolute right-3 top-7.5 text-indigo-800 cursor-pointer"
                    onClick={togglePasswordVisibilitycon}
                  >
                    {showPasswordcon ? (
                      <EyeOff width={22} />
                    ) : (
                      <Eye width={22} />
                    )}
                  </span>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="p-2 bg-gray-300 rounded-md cursor-pointer text-black"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={resetPassword}
                    className="p-2 bg-indigo-600 hover:!from-amber-400 hover:!to-indigo-700 rounded-md cursor-pointer text-white "
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          )}

        
        </div>
      </div>
    </div>
  );
}
