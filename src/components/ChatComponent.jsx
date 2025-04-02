// import React, { useCallback, useState } from "react";
// import { PieChart, Pie, Cell } from "recharts";

// const data = [
//   { name: "Group A", value: 400 },
//   { name: "Group B", value: 300 },
//   { name: "Group C", value: 300 },
//   { name: "Group D", value: 200 },
// ];

// const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

// const RADIAN = Math.PI / 180;
// const renderCustomizedLabel = ({
//   cx,
//   cy,
//   midAngle,
//   innerRadius,
//   outerRadius,
//   percent,
//   index,
// }) => {
//   const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
//   const x = cx + radius * Math.cos(-midAngle * RADIAN);
//   const y = cy + radius * Math.sin(-midAngle * RADIAN);

//   return (
//     <text
//       x={x}
//       y={y}
//       fill="white"
//       textAnchor={x > cx ? "start" : "end"}
//       dominantBaseline="central"
//     >
//       {`${(percent * 100).toFixed(0)}%`}
//     </text>
//   );
// };
// const TaskOverviewChart = () => {
//   return (
//     <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-md">
//       {/* Title */}
//       <h3 className="text-sm font-semibold text-gray-700 mb-4 px-3 py-1 bg-blue-100 rounded w-fit">
//         Task Overview
//       </h3>

//       <div className="flex items-center justify-between">
//         {/* Pie Chart with Labels */}
//         <PieChart width={300} height={300}>
//           <Pie
//             data={data}
//             cx={150}
//             cy={150}
//             labelLine={false}
//             label={renderCustomizedLabel}
//             outerRadius={120}
//             fill="#8884d8"
//             dataKey="value"
//           >
//             {data.map((entry, index) => (
//               <Cell
//                 key={`cell-${index}`}
//                 fill={COLORS[index % COLORS.length]}
//               />
//             ))}
//           </Pie>
//         </PieChart>

//         {/* Task List */}
//         {/* Task List */}
//         <div className="flex flex-col items-start ml-6 text-base space-y-3">
//           <p className="text-gray-700 font-semibold pb-5">
//             Total Task:{" "}
//             <span className="text-blue-600 text-lg font-bold">10</span>
//           </p>
//           <p className="text-gray-700 font-semibold pb-5">
//             Running Task:{" "}
//             <span className="text-green-600 text-lg font-bold">05</span>
//           </p>
//           <p className="text-gray-700 font-semibold pb-5">
//             Completed:{" "}
//             <span className="text-blue-600 text-lg font-bold">02</span>
//           </p>
//           <p className="text-gray-700 font-semibold pb-5">
//             Overdue: <span className="text-red-600 text-lg font-bold">02</span>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default TaskOverviewChart;

import React from "react";
import { PieChart, Pie, Cell } from "recharts";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];
const RADIAN = Math.PI / 180;

const renderCustomizedLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor={x > cx ? "start" : "end"}
      dominantBaseline="central"
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const TaskOverviewChart = ({ dashboardData }) => {
  const data = [
    { name: "Completed", value: dashboardData.total_todo_complete || 0 },
    { name: "Pending", value: dashboardData.total_todo_pending || 0 },
    { name: "Overdue", value: dashboardData.total_todo_overdue || 0 },
    { name: "Running", value: dashboardData.total_todo_running || 0 },
  ];

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-md">
      <h3 className="text-sm font-semibold text-gray-700 mb-4 px-3 py-1 bg-blue-100 rounded w-fit">
        Task Overview
      </h3>

      <div className="flex items-center justify-center lg:justify-between flex-wrap w-full">
        <PieChart width={300} height={300}>
          <Pie
            data={data}
            cx={150}
            cy={150}
            labelLine={false}
            label={renderCustomizedLabel}
            outerRadius={120}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
        </PieChart>

        <div className="grid lg:justify-end grid-cols-2 lg:flex lg:flex-col gap-3 items-start lg:ml-10 text-base m-auto">
          {[
            {
              label: "Total Task",
              value: dashboardData.total_todo || 0,
              color: "bg-green-600",
            },
            {
              label: "Running Task",
              value: dashboardData.total_todo_running || 0,
              color: "bg-orange-600",
            },
            {
              label: "Completed",
              value: dashboardData.total_todo_complete || 0,
              color: "bg-blue-600",
            },
            {
              label: "Overdue",
              value: dashboardData.total_todo_overdue || 0,
              color: "bg-yellow-600",
            },
          ].map((item, index) => (
            <div
              key={index}
              className="flex items-center gap-3 bg-gray-100 p-3 rounded-lg shadow-md w-full"
            >
              <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
              <p className="text-gray-700 md:text-lg text-sm font-semibold">
                {item.label}:{" "}
                <span
                  className={`${item.color} text-md font-bold text-white px-2 py-1 rounded-md`}
                >
                  {item.value}
                </span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TaskOverviewChart;
