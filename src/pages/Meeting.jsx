import React, { useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { getApi, postApi } from "../axios/apiService";
import moment from "moment";
import AddMeetingModal from "./AddMeetingmodal";
import { Spin, Tooltip } from "antd";
import Swal from "sweetalert2";
import { Eye, Filter, CalendarPlus } from "lucide-react";

import Pagination2 from "../components/Pagination2";
import { debounce } from "lodash";
import { useNavigate } from "react-router-dom";
export default function Meeting() {
  const navigate = useNavigate();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [allMeetings, setAllMeetings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [baseUrl, setBaseUrl] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchName, setSearchName] = useState("");

  const fetchAllMeetings = useCallback(async (page = 1, search = "") => {
    setIsLoading(true);
    try {
      const response = await getApi(
        `${API_ENDPOINTS.MEETING_LIST}?page=${page}&search=${search}`
      );

      if (response.data.meeting?.data) {
        setAllMeetings(response.data.meeting.data);
        setCurrentPage(response.data.meeting.current_page);
        setTotalPages(response.data.meeting.last_page || 1);
        setBaseUrl(response.data.base_url || "");
      }
    } catch (error) {
      console.error("Error fetching meetings:", error);
      toast.error("Error fetching meetings. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const debouncedFetchMeetings = useCallback(
    debounce((searchTerm) => {
      fetchAllMeetings(1, searchTerm);
    }, 300),
    [fetchAllMeetings]
  );

  useEffect(() => {
    fetchAllMeetings(currentPage, searchName);
  }, [currentPage]);

  const handleSearchChange = (e) => {
    setSearchName(e.target.value);
    debouncedFetchMeetings(e.target.value);
  };

  const handleDelete = async (meeting_id) => {
    if (!meeting_id) return toast.error("No meeting ID provided");

    setAllMeetings((prevMeetings) =>
      prevMeetings.filter((meeting) => meeting.id !== meeting_id)
    );

    try {
      await postApi(API_ENDPOINTS.MEETING_DELETE, { meeting_id });
      toast.success("Meeting deleted successfully!");
      fetchAllMeetings(currentPage);
    } catch (error) {
      toast.error("Error deleting meeting. Please try again.");
    }
  };

  const confirmDelete = (meeting_id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        handleDelete(meeting_id);
        Swal.fire("Deleted!", "Your meeting has been deleted.", "success");
      }
    });
  };

  const handleViewClick = (meetingId) => {
    if (meetingId) {
      navigate(`/assigned-meeting-details/${meetingId}`);
    } else {
      console.error("Meeting ID is missing!");
    }
  };

  return (
    <>
      <div className="overflow-hidden sm:ml-[250px] ml-[50px] bg-gradient-to-r from-[#FFFFFF] to-[#F0F4FF]">
        <div className="mt-16 w-full h-[calc(100vh-4rem)] flex-1 overflow-x-hidden p-2 sm:p-6 bg-[#F6F6F6]">
          <div className="bg-[#F6F6F6] w-full">
            <h1 className="font-semibold text-3xl sm:mb-7 mb-2">Meetings</h1>

            {/* Search & Create Meeting */}
            <div className="flex justify-between flex-col lg:flex-row mb-5 gap-5">
              <div className="flex gap-5">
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
            <div>
            <button
                onClick={() => setIsModalVisible(true)}
                className="bg-[#613AEB] rounded-full px-4 py-2 text-white text-lg font-medium hover:bg-amber-400 cursor-pointer transition duration-200 flex items-center gap-2"
              >
                <CalendarPlus size={20} /> Create Meeting
              </button>
            </div>
            </div>

            {/* Meeting Table */}
            <div className="w-full bg-white p-6 sm:py-4 rounded-4xl border shadow">
              {/* <section className="mb-5 flex justify-between items-center">
                <h4 className="font-semibold">Meetings</h4>
                <select className="border border-[#B5B7C0] rounded-4xl px-[15px] py-[6px] text-[#B5B7C0]">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </section> */}

              {/* Table */}

              <section className="mb-5 p-2">
                    <h1 className="font-semibold">Meeting List</h1>
                  </section>
              {isLoading ? (
                <section className="w-full h-full overflow-auto flex justify-center items-center p-10">
                  <Spin tip="Loading" style={{ color: "red" }} size="large" />{" "}
                </section>
              ) : (
                <section className="w-full h-full overflow-auto text-nowrap ">
                  <table className="table-auto w-full rounded-lg ">
                    <thead>
                      <tr className="bg-gray-200 text-gray-700 text-left text-sm uppercase">
                        <th className="px-4 py-2">Meeting Name</th>
                        <th className="px-4 py-2">Date</th>
                        <th className="px-4 py-2">Time</th>
                        <th className="px-4 py-2">Meeting With</th>
                        <th className="px-4 py-2">Meeting Creator</th>
                        <th className="px-4 py-2">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allMeetings.length > 0 ? (
                        allMeetings?.map((meeting) => (
                          <tr key={meeting.id} className="border-t border-b text-left text-sm">
                            <td className="px-4 py-2 capitalize text-sm">
                              {meeting.meeting_name}
                            </td>
                            <td className="px-4 py-2">
                              {moment(meeting.due_date).format("D MMM YYYY")}
                            </td>
                            <td className="px-4 py-2">
                              {moment(meeting.time_reminder, "HH:mm").format(
                                "hh:mm A"
                              )}
                            </td>

                            <td className="px-6 py-4 text-sm text-gray-900">
                              {meeting.assaign_id?.length > 0 ? (
                                <div className="flex -space-x-2">
                                  {meeting.assaign_id
                                    .filter((user) => user !== null)
                                    .map((user, index) =>
                                      user?.profile_image ? (
                                        <Tooltip
                                          overlayClassName="custom-tooltip-bounce"
                                          key={user?.id}
                                          title={user?.name || "User"}
                                          arrow={true}
                                          placement="top"
                                        >
                                          <img
                                            src={`${baseUrl}/${user.profile_image}`}
                                            alt={user?.name || "User"}
                                            className="w-8 h-8 rounded-full border-2 border-white cursor-pointer"
                                            style={{
                                              zIndex:
                                                meeting.assaign_id.length -
                                                index,
                                            }}
                                            a
                                          />
                                        </Tooltip>
                                      ) : (
                                        <Tooltip
                                          overlayClassName="custom-tooltip-bounce trang transition duration-500"
                                          key={user?.id}
                                          title={user?.name || "User"}
                                          placement="top"
                                        >
                                          <div
                                            className="w-8 h-8 rounded-full bg-[#613AEB] cursor-pointer flex items-center justify-center text-xs font-bold text-white border-2 border-white"
                                            style={{
                                              zIndex:
                                                meeting.assaign_id.length -
                                                index,
                                            }}
                                          >
                                            {user?.name
                                              ?.charAt(0)
                                              ?.toUpperCase() || "U"}
                                          </div>
                                        </Tooltip>
                                      )
                                    )}
                                </div>
                              ) : (
                                "No employee assigned"
                              )}
                            </td>

                            <td className="px-4 py-2 capitalize">
                              {meeting.meeting_creator}
                            </td>

                            <td className="px-4 py-2   ">
                              <button
                                onClick={() => handleViewClick(meeting.id)}
                                className="bg-[#613AEB] text-white px-3 py-2 rounded-xl text-sm flex items-center hover:bg-amber-400 cursor-pointer transition gap-2"
                              >
                                <Eye size={14} />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan="5"
                            className="text-center py-4 text-gray-500"
                          >
                            No meetings found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  <Pagination2
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalPages={totalPages}
                  />
                </section>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Meeting Modal */}
      <AddMeetingModal
        isVisible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onMeetingAdded={fetchAllMeetings}
      />
    </>
  );
}
