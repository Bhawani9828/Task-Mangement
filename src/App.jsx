import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {  useEffect, useState } from "react";
import Cookies from "js-cookie";
import "./App.css";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import { ToastContainer } from "react-toastify";
import ErrorBoundary from "./ErrorBoundary";
import { TaskProvider } from "./ContextApi/TaskContext";
import { EmployeeProvider } from "./ContextApi/EmployeeContext";
import { getToken, onMessage } from "firebase/messaging";
import { messaging } from "./firebase";
import { lazy, Suspense } from "react";
import "./App.css";


// Lazy Load Components
const Register = lazy(() => import("./auth/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Taskview = lazy(() => import("./pages/Taskview"));
const Login = lazy(() => import("./auth/Login"));
const Employeelist = lazy(() => import("./pages/Employeelist"));
const Meeting = lazy(() => import("./pages/Meeting"));
const Noties = lazy(() => import("./pages/Noties"));
const Category = lazy(() => import("./pages/Category"));
const Profile = lazy(() => import("./pages/Profile"));
const MyCalendar = lazy(() => import("./pages/Calendar"));
const AssignedTodoDetails = lazy(() => import("./pages/AssignedTodoDetails"));
const AssignedMeetingDetails = lazy(() => import("./pages/assignedMeetingDetails"));
function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notification, setNotification] = useState(null);
  const [userRole, setUserRole] = useState(""); 
  const [isAdmin, setIsAdmin] = useState(false);
  const [userData, setUserData] = useState(null);


  async function requestPermission() {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      // Generate Token
      const fcm_token = await getToken(messaging, {
        vapidKey:
          "BFhd5y1hPoIweuQvdVmOFeY8rjKZNG5FfJ8QdGWV97riq2rJsKwaaVTJhWLSdXKC1t_hiDREP8Mz6Zu45ofVvgA",
      });
      console.log("FcmToken Gen", fcm_token);
      localStorage.setItem("FcmToken",fcm_token )
      // Send this token  to server ( db)
    } else if (permission === "denied") {
      alert("You denied for the notification");
    }
  }

  useEffect(() => {
    requestPermission();
  
    const unsubscribe = onMessage(messaging, (payload) => {
      console.log("🔔 Message received: ", payload); 
  
     
      const notificationData = {
        title: payload?.notification?.title || "No Title",
        body: payload?.notification?.body || "No Body",
        data: payload?.data || {},  
      };
  
      console.log("📩 Parsed Notification:", notificationData);
      setNotification(notificationData);
    });
  
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const token = Cookies.get("token");
    const role = Cookies.get("role");
    const user = localStorage.getItem("user");
    

    if (!token && location.pathname !== "/register") {
      navigate("/");
    } else {
      setIsAuthenticated(true);
      setUserRole(role);
      setIsAdmin(role === "Admin");

     // Validate JSON before parsing
     if (user) {
      try {
        const parsedUser = JSON.parse(user);
        setUserData((prevUserData) => prevUserData || parsedUser);
      } catch (error) {
        console.error("Error parsing user data from localStorage:", error);
        localStorage.removeItem("user"); // Corrupt data remove karna
      }
    }
    }
  }, [navigate]);

  const isLoginPage = location.pathname === "/";
  const isRegisterPage = location.pathname === "/register";

  return (
    <>
   
      <ErrorBoundary>
        <TaskProvider>
          <EmployeeProvider>
          
            <ToastContainer />
            {!isLoginPage && !isRegisterPage && <Topbar  notification={notification} user={userData} />}
            {!isLoginPage && !isRegisterPage && <Sidebar role={userRole} />}
            <Suspense fallback={<div>Loading...</div>}>
            <Routes>
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<Login />} />
              <Route
                path="/dashboard"
                element={isAuthenticated ? <Dashboard /> : <Login />}
              />
           
              <Route
                path="/meeting"
                element={isAuthenticated ? <Meeting /> : <Login />}
              />
               <Route  
                path="/notice"
                element={isAuthenticated ? <Noties /> : <Login />}
              />
         
              <Route
                path="/category"
                element={isAuthenticated ? <Category /> : <Login />}
              />
              <Route
                path="/taskview"
                element={isAuthenticated ? <Taskview /> : <Login />}
              />
              <Route
                path="/profile"
                element={isAuthenticated ? <Profile /> : <Login />}
              />
              <Route
                path="/calendar"
                element={isAuthenticated ? <MyCalendar /> : <Login />}
              />
      <Route path="/assigned-todo-details/:todoId" element={isAuthenticated ? <AssignedTodoDetails /> : <Login />} />
      <Route path="/assigned-meeting-details/:meetingId" element={isAuthenticated ? <AssignedMeetingDetails /> : <Login />} />




{isAdmin && (
          <>
              <Route
                path="/employeelist"
                element={isAuthenticated ? <Employeelist /> : <Login />}
              />

              
          </>
        )}
            </Routes>
            </Suspense>
          </EmployeeProvider>
        </TaskProvider>
      </ErrorBoundary>
    </>
  );
}

export default App;



