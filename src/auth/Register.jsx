import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { Eye, EyeOff, LockKeyhole, Users, Mail, Phone } from "lucide-react";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { postApi } from "../axios/apiService";
import registerimg from "../assets/images/register.jpg";
export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    password_confirmation: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!validateMobile(formData.mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
  
    if (formData.password !== formData.password_confirmation) {
      toast.error("Passwords do not match!");
      return;
    }
  
    try {
      const response = await postApi(API_ENDPOINTS.REGISTER, formData);
      const responseData = response.data;
  
      if (responseData.status) {  
        Cookies.set("token", responseData.token_type); 
        Cookies.set("userId", responseData.user.id);
        toast.success(responseData.message);
        navigate("/");
      } else {
        toast.error(responseData.message || "Something went wrong!");
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Registration failed";
      toast.error(errorMessage);
    }
  };
  
  const validateMobile = (mobile) => /^[0-9]{10}$/.test(mobile);
  const togglePasswordVisibility = () => setShowPassword((prev) => !prev);

  return (
    <div className="flex flex-col md:flex-row h-screen">
      <div className="w-full md:w-1/2 h-[200px] md:h-full">
        <img
          src={registerimg}
          alt="Register for Task Management"
          className="w-full h-full object-contain"
        />
      </div>
      <div className="w-full md:w-1/2 h-screen flex items-center justify-center bg-indigo-600">
        <div className="bg-white p-10 rounded-2xl shadow-md w-[60%] max-w-lg">
          <h2 className="text-4xl font-bold text-black mb-6 text-center">
            Register
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-4 relative">
              <span className="absolute left-3 top-2 text-indigo-500">
                <Users width={18} />
              </span>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                type="text"
                placeholder="Full Name"
                className="pl-10 p-2 w-full border rounded-lg bg-gray-100"
              />
            </div>

            <div className="mb-4 relative">
              <span className="absolute left-3 top-2 text-indigo-500">
                <Mail width={18} />
              </span>
              <input
                name="email"
                value={formData.email}
                onChange={handleChange}
                type="email"
                placeholder="Email Address"
                className="pl-10 p-2 w-full border rounded-lg bg-gray-100"
              />
            </div>

            <div className="mb-4 relative">
              <span className="absolute left-3 top-2 text-indigo-500">
                <Phone width={18} />
              </span>
              <input
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                type="text"
                placeholder="Mobile Number"
                className="pl-10 p-2 w-full border rounded-lg bg-gray-100"
              />
            </div>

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

            <div className="mb-4 relative">
              <span className="absolute left-3 top-2 text-indigo-500">
                <LockKeyhole width={18} />
              </span>
              <input
                name="password_confirmation"
                value={formData.password_confirmation}
                onChange={handleChange}
                type={showPassword ? "text" : "password"}
                placeholder="Confirm Password"
                className="pl-10 pr-10 p-2 w-full border rounded-lg bg-gray-100"
              />
              <span
                className="absolute right-3 top-2 text-indigo-500 cursor-pointer"
                onClick={togglePasswordVisibility}
              >
                {showPassword ? <EyeOff width={18} /> : <Eye width={18} />}
              </span>
            </div>

            <button className="w-full bg-indigo-600 text-white cursor-pointer p-2 rounded-lg font-semibold">
              Register
            </button>

            <p className="text-center text-gray-600 mt-4">
              Already have an account?{" "}
              <Link href="/login" className="text-indigo-500">
                Login Here
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
