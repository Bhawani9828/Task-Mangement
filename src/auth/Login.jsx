import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import axios from "axios";
import Cookies from "js-cookie";
import loginlogo from "../assets/images/singhsoft.svg";
import singhsoftimg from "../assets/images/heroside-img.png";
import { LockKeyhole, Users, Eye, EyeOff } from "lucide-react";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { getApi, postApi } from "../axios/apiService";
import loginimg from "../assets/images/login.jpg";

function Login() {
  const base = import.meta.env.VITE_BASE_URL;
  const [formData, setFormData] = useState({
    mobile: "",
    password: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate mobile number
    if (!validateMobile(formData.mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      const response = await postApi(API_ENDPOINTS.LOGIN, {
        mobile: formData.mobile,
        password: formData.password,
      });

      if (response.data.access_token) {
        // Save token in cookies
        Cookies.set("token", response.data.access_token, { expires: 7 });
        Cookies.set("userId", response.data.user.id, { expires: 7 });
        Cookies.set("role", response.data.user.role, { expires: 7 });
        Cookies.set("baseUrl", response.data.base_url, { expires: 7 });

        localStorage.setItem("user", JSON.stringify(response.data.user));
        const expiresAt = Date.now() + response.data.expires_in * 1000; 
        localStorage.setItem("token_expiry", expiresAt);

        toast.success(response.data.message);

      
        const fcm_token = localStorage.getItem("FcmToken");

        if (fcm_token) {
          await getApi(API_ENDPOINTS.FCM_TOKEN_SEND, {
            fcm_token: fcm_token,
          });
        } else {
          console.warn("No FCM token found in localStorage");
        }

        // Navigate to dashboard
        navigate("/dashboard");
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Login error:", error);
      const errorMessage =
        error.response?.data?.message || "Something went wrong";
      toast.error(errorMessage);
    }
  };

  // Validate mobile number
  const validateMobile = (mobile) => {
    const regex = /^[0-9]{10}$/;
    return regex.test(mobile);
  };

  // Toggle Password Visibility
  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <div className="flex flex-col md:flex-row h-screen">
      <div className="w-full hidden md:block md:w-1/2 h-[100vh] sm:h-full">
        <img
          src={loginimg}
          alt="Register for Task Management"
          className="w-full h-full "
        />
      </div>
      <div className="w-full md:w-1/2 h-[100vh] md:h-full flex items-center justify-center bg-indigo-500">
        <div className="bg-white p-16 rounded-2xl shadow-md min-w-96 w-[60%] max-w-full">
          <h2 className="text-4xl font-bold text-black mb-8">Login</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-4 relative">
              <span className="absolute left-3 top-2 text-indigo-500">
                <Users width={18} />
              </span>
              <input
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                type="text"
                placeholder="Username"
                className="pl-10 p-2 w-full border rounded-lg bg-gray-100"
              />
            </div>
            {/* <div className="mb-4 relative">
              <span className="absolute left-3 top-2 text-indigo-500">
                <LockKeyhole width={18} />
              </span>
              <input
                name="password"
                value={formData.password}
                onChange={handleChange}
                type="password"
                placeholder="Password"
                className="pl-10 p-2 w-full border rounded-lg bg-gray-100"
              />
            </div> */}

            {/* Password Field with Eye Icon */}
            <div className="mb-4 relative">
              <span className="absolute left-3 top-2 text-indigo-500">
                <LockKeyhole width={18} />
              </span>
              <input
                name="password"
                value={formData.password}
                onChange={handleChange}
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className="pl-10 pr-10 p-2 w-full border rounded-lg bg-gray-100"
              />
              <span
                className="absolute right-3 top-2 text-indigo-500 cursor-pointer"
                onClick={togglePasswordVisibility}
              >
                {showPassword ? <EyeOff width={18} /> : <Eye width={18} />}
              </span>
            </div>

            <div className="text-right mb-4">
              <Link href="#" className="text-indigo-500 text-sm">
                Forget Password
              </Link>
            </div>
            <button className="w-full bg-indigo-600 text-white cursor-pointer p-2 rounded-lg font-semibold">
              Login
            </button>
            <p className="text-center text-gray-600 mt-4">
              <Link to="/register">Register Here</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
