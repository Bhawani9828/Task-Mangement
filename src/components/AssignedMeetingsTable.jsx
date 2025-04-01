import dayjs from "dayjs";
import moment from "moment";
import StatusDropdown from "./StatusDropdown";

export const AssignedMeetingsTable = ({
  meetingDetails,
  userType,
  handleStatusChange,
  handleAcceptReject,
}) => {
  const shouldDisplayColumn = (key) => {
    return meetingDetails.some((task) => task[key] !== null);
  };

  return (
    <div className="w-full flex-1 overflow-x-hidden bg-[#F6F6F6] overflow-y-auto text-lg font-medium">
      <div className="mx-auto w-full h-full overflow-auto text-nowrap">
        <div className="w-full bg-gradient-to-r from-[#FFFFFF] to-[#F0F4FF] sm:px-6 p-3 sm:py-4 rounded-4xl border shadow ">
          <h1 className="font-semibold mb-5">Assigned Meeting</h1>

          {meetingDetails.length === 0 ? (
            <div className="text-center py-4">No meeting available.</div>
          ) : (
            <div className="overflow-auto text-nowrap w-full mx-auto">
            <table className="table-auto w-full rounded-lg mx-auto  h-full overflow-auto text-nowrap  ">
              <thead className="bg-gray-200 w-full">
                <tr className="bg-gray-200 text-gray-700 text-left w-full  text-sm uppercase">
                  {userType === "host" ? (
                    <>
                      <th className="px-4 py-2">Host ID</th>
                      <th className="px-4 py-2">Assigned User</th>
                      {shouldDisplayColumn("task_start") && (
                        <th className="px-4 py-2">Task Start</th>
                      )}
                      {shouldDisplayColumn("task_end") && (
                        <th className="px-4 py-2">Task End</th>
                      )}
                      <th className="px-4 py-2">Status</th>
                      {shouldDisplayColumn("remark") && (
                        <th className="px-4 py-2">Remark</th>
                      )}
                      <th className="px-4 py-2">Created At</th>
                      <th className="px-4 py-2">Updated At</th>
                    </>
                  ) : (
                    <>
                      <th className="px-4 py-2">Assigned User</th>
                      {shouldDisplayColumn("task_start") && (
                        <th className="px-4 py-2">Task Start</th>
                      )}
                      {shouldDisplayColumn("task_end") && (
                        <th className="px-4 py-2">Task End</th>
                      )}
                      <th className="px-4 py-2">Status</th>
                      {meetingDetails.some(
                        (meeting) => meeting.status === "pending"
                      ) &&
                        userType !== "host" && (
                          <th className="px-4 py-2">Action</th>
                        )}
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {meetingDetails.length === 0 ? (
                  <tr className="text-sx">
                    <td
                      colSpan={userType === "host" ? 8 : 5}
                      className="text-center py-4"
                    >
                      No meeting available.
                    </td>
                  </tr>
                ) : (
                  meetingDetails.map((task) => (
                    <tr key={task.id} className="border-t border-b text-sm">
                      {userType === "host" ? (
                        <>
                          {/* Host ID */}
                          <td className="px-4 py-2">{task.host_id}</td>

                          {/* Assigned User */}
                          <td className="px-4 py-2">
                            {task.assined_user || "Unknown"}
                          </td>

                          {/* Task Start */}
                          {shouldDisplayColumn("task_start") && (
                            <td className="px-4 py-2">
                              {moment(task.task_start).format(
                                "D MMM YYYY, HH:mm"
                              )}
                            </td>
                          )}

                          {/* Task End */}
                          {shouldDisplayColumn("task_end") && (
                            <td className="px-4 py-2">
                              {task.task_end
                                ? new Date(task.task_end).toLocaleString()
                                : "N/A"}
                            </td>
                          )}

                          {/* Status Column with Conditional Rendering */}

                          {userType === "host" && (
                            <td className="px-4 py-2">
                              <span
                                className={`px-3 py-1 rounded-full text-white text-sm font-semibold 
                              ${
                                task.status === "complete"
                                  ? "bg-green-500"
                                  : task.status === "process"
                                  ? "bg-orange-400"
                                  : task.status === "hold"
                                  ? "bg-blue-500"
                                  : task.status === "cancel"
                                  ? "bg-red-500"
                                  : "bg-gray-400"
                              }`}
                              >
                                {task.status
                                  ? task.status.charAt(0).toUpperCase() +
                                    task.status.slice(1)
                                  : "Pending"}
                              </span>
                            </td>
                          )}

                          {userType !== "host" && (
                            <td className="px-4 py-2">
                              {task.status === "accept" ? (
                                <StatusDropdown
                                  key={task.id + task.status}
                                  task={task}
                                  handleStatusChange={handleStatusChange}
                                />
                              ) : (
                                <span>{task.status}</span>
                              )}
                            </td>
                          )}

                          {/* Remark */}
                          {shouldDisplayColumn("remark") && (
                            <td className="px-4 py-2">
                              {task.remark || "No Remark"}
                            </td>
                          )}

                          {/* Created At */}
                          <td className="px-4 py-2">
                            {dayjs(task.created_at).format("DD-MM-YY HH:mm:ss")}
                          </td>

                          {/* Updated At */}
                          <td className="px-4 py-2">
                            {dayjs(task.updated_at).format(
                              "DD-MM-YYYY HH:mm:ss"
                            )}
                          </td>
                        </>
                      ) : (
                        <>
                          {/* Assigned User */}
                          <td className="px-4 py-2">
                            {task.assined_user || "Unknown"}
                          </td>

                          {/* Task Start */}
                          {shouldDisplayColumn("task_start") && (
                            <td className="px-4 py-2">
                              {task.task_start
                                ? new Date(task.task_start).toLocaleString()
                                : "N/A"}
                            </td>
                          )}

                          {/* Task End */}
                          {shouldDisplayColumn("task_end") && (
                            <td className="px-4 py-2">
                              {task.task_end
                                ? new Date(task.task_end).toLocaleString()
                                : "N/A"}
                            </td>
                          )}

                          {/* Host Side - Status Column */}
                          {userType === "host" && (
                            <td className="px-4 py-2">
                              <span>{task.status || "pandding"}</span>{" "}
                              {/* ✅ Host ke liye sirf text */}
                            </td>
                          )}

                          {/* User Side - Status Column */}
                          {userType !== "host" && (
                            <td className="px-4 py-2">
                              {/* Accept hone ke baad ya uske baad bhi dropdown dikhana */}
                              {task.status === "accept" ||
                              task.status === "complete" ||
                              task.status === "process" ||
                              task.status === "hold" ? (
                                <StatusDropdown
                                  key={task.id}
                                  task={task}
                                  handleStatusChange={handleStatusChange}
                                />
                              ) : (
                                <span>{task.status}</span>
                              )}
                            </td>
                          )}

                          {/* Action (for non-host users) */}
                          {userType !== "host" && (
                            <td className="px-4 py-2 flex space-x-2">
                              {task.status === "pending" && (
                                <>
                                  {/* Accept Button */}
                                  <button
                                    className="bg-[#613AEB] text-white px-3 py-2 rounded-xl text-sm flex items-center hover:bg-amber-400 transition gap-2 cursor-pointer"
                                    onClick={() =>
                                      handleAcceptReject(task.id, "accept")
                                    }
                                  >
                                    Accept
                                  </button>

                                  {/* Reject Button */}
                                  <button
                                    className="bg-[#BD5252] text-white px-3 py-2 rounded-xl text-sm flex items-center hover:bg-amber-400 transition gap-2 cursor-pointer"
                                    onClick={() =>
                                      handleAcceptReject(task.id, "reject")
                                    }
                                  >
                                    Reject
                                  </button>
                                </>
                              )}
                            </td>
                          )}
                        </>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
