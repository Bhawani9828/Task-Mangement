import { Dropdown, Button, Space, Input, Modal } from "antd";
import { DownOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";

const statusOptions = [
  {
    label: "In Progress",
    value: "process",
    color: "text-orange-400",
    dot: "bg-orange-400",
    bgColor: "#fab111",
  },
  {
    label: "Completed",
    value: "complete",
    color: "text-green-500",
    dot: "bg-green-500",
    bgColor: "#22C55E",
  },
  {
    label: "On Hold",
    value: "hold",
    color: "text-blue-500",
    dot: "bg-blue-500",
    bgColor: "#3B82F6",
  },
  {
    label: "Cancelled",
    value: "cancel",
    color: "text-red-500",
    dot: "bg-red-500",
    bgColor: "#EF4444",
  },
  {
    label: "Not Started",
    value: "not_started",
    color: "text-gray-400",
    dot: "bg-gray-400",
    bgColor: "#9CA3AF",
  },
];

const getStatus = (value) =>
  statusOptions.find((s) => s.value === value) || statusOptions[0];

const StatusDropdown = ({ task, handleStatusChange }) => {
  const [status, setStatus] = useState(task.status);
  const [remark, setRemark] = useState("");
  const [isModalVisible, setIsModalVisible] = useState(false);

  useEffect(() => {
    setStatus(task.status);
  }, [task.status]);

  const handleMenuClick = (newStatus) => {
    if (newStatus === "cancel" || newStatus === "hold ") {
      setIsModalVisible(true);
    } else {
      updateStatus(newStatus, "");
    }
    setStatus(newStatus);
  };

  const updateStatus = (newStatus, remarkText) => {
    handleStatusChange(task.id, newStatus, remarkText);
    setIsModalVisible(false);
    setRemark("");
  };

  const menu = {
    items: statusOptions.map((status) => ({
      key: status.value,
      label: (
        <div
          className="flex items-center gap-2 p-2 cursor-pointer hover:bg-gray-100 rounded"
          style={{ backgroundColor: "#F0F0F0" }}
          onClick={() => handleMenuClick(status.value)}
        >
          <span className={`w-2 h-2 rounded-full ${status.dot}`}></span>
          <span className={status.color}>{status.label}</span>
        </div>
      ),
    })),
  };

  return (
    <>
      {/* Status Dropdown */}
      <Dropdown menu={menu} trigger={["click"]}>
        <Button
          className="flex items-center gap-2 !px-2 py-2 rounded-lg text-white status-btn"
          style={{ backgroundColor: getStatus(status).bgColor }}
        >
          <Space>
            <span className="flex items-center gap-2 text-white font-bold">
              <span className={`w-2 h-2 rounded-full bg-white`}></span>
              {getStatus(status).label}
            </span>
            <DownOutlined />
          </Space>
        </Button>
      </Dropdown>

      {/* Remark Modal */}
      <Modal
        title="Add Remark"
        open={isModalVisible}
        onOk={() => updateStatus(status, remark)}
        onCancel={() => setIsModalVisible(false)}
        okText="Submit"
        cancelText="Cancel"
      >
        <Input
          placeholder="Enter remark"
          value={remark}
          onChange={(e) => setRemark(e.target.value)}
        />
      </Modal>
    </>
  );
};

export default StatusDropdown;
