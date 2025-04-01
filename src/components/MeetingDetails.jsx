import React, { useState } from "react";
import moment from "moment";

export const MeetingDetails = ({ meetingDetailsbyId, base_url }) => {
  const [selectedImage, setSelectedImage] = useState(null);

  const openImageModal = (imageUrl) => {
    setSelectedImage(imageUrl);
  };

  const closeImageModal = () => {
    setSelectedImage(null);
  };

  const imageCount = meetingDetailsbyId?.todo_image?.length || 0;

  
  let gridClass = "grid-cols-1"; 
  if (imageCount === 2) gridClass = "grid-cols-2";
  else if (imageCount === 3) gridClass = "grid-cols-3";
  else if (imageCount >= 4)
    gridClass = "grid-cols-2 md:grid-cols-3 lg:grid-cols-4";

  return (
    <div className="w-full bg-gradient-to-r from-[#FFFFFF] to-[#F0F4FF] sm:px-8 p-6 sm:py-6 rounded-3xl mb-10 border border-[#E0E0E0] shadow-lg hover:shadow-xl transition-shadow duration-300">
      <div className="flex justify-between">
        <h1 className="font-semibold  text-2xl mb-6 text-[#613AEB]">
          Meeting Details
        </h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-1/2 space-y-5">
          <div className="flex items-center space-x-3">
            <span className="text-[#613AEB] font-bold">Meeting Name:</span>
            <span className="text-[#444444]">
              {meetingDetailsbyId?.meeting_name}
            </span>
          </div>

          <div className="flex items-start space-x-3">
            <span className="text-[#613AEB] font-bold">Description:</span>
            <span className="text-[#444444]">
              {meetingDetailsbyId?.description}
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-[#613AEB] font-bold">Due Date:</span>
            <span className="text-[#444444]">
              {meetingDetailsbyId?.due_date}
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-[#613AEB] font-bold">Priority:</span>
            <span
              className={`px-3 py-1 rounded-full text-sm font-semibold ${
                meetingDetailsbyId?.priority === "High"
                  ? "bg-red-100 text-red-600"
                  : meetingDetailsbyId?.priority === "Medium"
                  ? "bg-yellow-100 text-yellow-600"
                  : "bg-green-100 text-green-600"
              }`}
            >
              {meetingDetailsbyId?.priority}
            </span>
          </div>

          <div className="flex items-start space-x-3">
            <span className="text-[#613AEB] font-bold">Assigned Users:</span>
            <ul className="flex flex-wrap gap-2">
              {meetingDetailsbyId?.assaign_id?.map((user) => (
                <li
                  key={user.id}
                  className="bg-[#613AEB] text-white px-3 py-1 rounded-full md:text-sm text-[10px]"
                >
                  {user.name}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-[#613AEB] font-bold">Created At:</span>
            <span className="text-[#444444]">
              {moment(meetingDetailsbyId?.created_at).format(
                "D MMM YYYY, HH:mm"
              )}
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-[#613AEB] font-bold">Updated At:</span>
            <span className="text-[#444444]">
              {moment(meetingDetailsbyId?.updated_at).format(
                "D MMM YYYY, HH:mm"
              )}
            </span>
          </div>
        </div>

        {/* Right Side - Dynamic Grid Images */}
        <div className="w-full lg:w-1/2">
          <div className={`grid ${gridClass} gap-4 mt-4`}>
            {meetingDetailsbyId?.todo_image?.map((image) => (
              <div
                key={image.id}
                className="cursor-pointer"
                onClick={() => openImageModal(`${base_url}/${image.image}`)}
              >
                <img
                  src={`${base_url}/${image.image}`}
                  alt={`Todo Image ${image.id}`}
                  className="w-full h-50 object-cover rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full-Screen Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75"
          onClick={closeImageModal}
        >
          <div className="relative max-w-4xl max-h-full">
            <img
              src={selectedImage}
              alt="Full-Screen Todo Image"
              className="max-w-full max-h-screen"
            />
            <button
              className="absolute top-4 right-4 text-white text-2xl bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75"
              onClick={closeImageModal}
            >
              &times;
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
