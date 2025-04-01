// import React from "react";
// import { Swiper, SwiperSlide } from "swiper/react";
// import { Navigation, Pagination, Autoplay } from "swiper/modules";
// import "swiper/css";
// import "swiper/css/navigation";
// import "swiper/css/pagination";

// const SwiperSlider = () => {
//   const slides = [
//     {
//       id: 1,
//       title: "Meeting With Client",
//       description: "Redesign motion graphic and call to client. Also ask for more info.",
//       date: "24th April",
//       time: "🕒 12:30 pm",
//       img: "https://gratisography.com/wp-content/uploads/2024/11/gratisography-augmented-reality-800x525.jpg",
//     },
//     {
//       id: 2,
//       title: "Project Review",
//       description: "Discuss project milestones and update the roadmap.",
//       date: "25th April",
//       time: "🕒 3:00 pm",
//       img: "https://gratisography.com/wp-content/uploads/2024/11/gratisography-augmented-reality-800x525.jpg",
//     },
//     {
//       id: 3,
//       title: "Team Brainstorming",
//       description: "Gather feedback and plan the next sprint.",
//       date: "26th April",
//       time: "🕒 10:00 am",
//       img: "https://gratisography.com/wp-content/uploads/2024/11/gratisography-augmented-reality-800x525.jpg",
//     },
//   ];

//   return (
//     <Swiper
//       modules={[ Pagination, Autoplay]}
//       spaceBetween={20}
//       slidesPerView={1}
     
//       pagination={{ clickable: true }}
//       autoplay={{ delay: 5000 }}
//       className="w-full"
//     >
//       {slides.map((slide) => (
//         <SwiperSlide key={slide.id} className="p-5 bg-white rounded-xl shadow-lg">
//           <div className="flex flex-col gap-3">
//             <div className="flex justify-between">
//               <h3 className="font-semibold text-gray-700">{slide.title}</h3>
//               <span className="bg-blue-100 text-blue-600 px-2 py-1 text-xs rounded-md">Low</span>
//             </div>
//             <div className="flex gap-4 items-center">
//               <img src={slide.img} alt="Meeting" className="w-16 h-16 rounded-lg" />
//               <p className="text-sm text-gray-500">{slide.description}</p>
//             </div>
//             <p className="text-gray-600 text-sm mt-2">{slide.date}</p>
//             <p className="text-blue-600 font-semibold">{slide.time}</p>
//           </div>
//         </SwiperSlide>
//       ))}
//     </Swiper>
//   );
// };

// export default SwiperSlider;





import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

const SwiperSlider = ({ items, type }) => {
  return (
    <Swiper
      modules={[Pagination, Autoplay]}
      spaceBetween={20}
      slidesPerView={1}
      pagination={{ clickable: true }}
      autoplay={{ delay: 5000 }}
      className="w-full"
    >
      {items.length > 0 ? (
        items.map((item, index) => (
          <SwiperSlide key={index} className="p-5 bg-white rounded-xl shadow-lg">
            <div className="flex flex-col gap-3">
              <h3 className="font-semibold text-gray-700">{item.title || "No Title"}</h3>
              <p className="text-sm text-gray-500">{item.description || "No Description"}</p>
              <p className="text-gray-600 text-sm mt-2">{item.date || "No Date Available"}</p>
              <p className="text-blue-600 font-semibold">{item.time || "No Time Set"}</p>
              {type === "todo" && <span className="bg-yellow-100 text-yellow-600 px-2 py-1 text-xs rounded-md">Todo</span>}
            </div>
          </SwiperSlide>
        ))
      ) : (
        <SwiperSlide className="p-5 bg-white rounded-xl shadow-lg">
          <p className="text-gray-500 text-center">No Upcoming {type === "meeting" ? "Meetings" : "Todos"}</p>
        </SwiperSlide>
      )}
    </Swiper>
  );
};

export default SwiperSlider;

