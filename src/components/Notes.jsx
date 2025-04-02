import { useEffect, useState } from "react";
import { getApi, postApi } from "../axios/apiService";
import { toast } from "react-toastify";
import API_ENDPOINTS from "../axios/apiEndpoints";
import { Edit, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import { Button, Form, Modal, Spin, Input, Tooltip } from "antd";
import TextArea from "antd/es/input/TextArea";
import Cookies from "js-cookie";
export default function Notes({ showModal, handleClose }) {
  const [allNotes, setAllNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    title: "",
    description: "",
    content: "",
  });
  const [errors, setErrors] = useState({});
  const Role = Cookies.get("role");
  useEffect(() => {
    if (showModal) {
      fetchAllNotes();
    }
  }, [showModal]);

  const fetchAllNotes = async () => {
    setIsLoading(true);
    try {
      const response = await getApi(API_ENDPOINTS.NOTE_LIST);

      if (
        response.data &&
        response.data.note_list &&
        Array.isArray(response.data.note_list.data)
      ) {
        setAllNotes(response.data.note_list.data);
      } else {
        console.error("Unexpected API response structure:", response);
      }
    } catch (error) {
      console.error("Error fetching notes:", error);
      toast.error("Error fetching notes.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditNote = (note) => {
    setFormData({
      userId: Cookies.get("userId") || "",
      id: note.id,
      title: note.title || "",
      description: note.description || "",
    });
  };

  const handleSaveNote = async () => {
    setErrors({});

    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error("All fields are required.");
      return;
    }

    try {
      let response;
      if (formData.id) {
        response = await postApi(API_ENDPOINTS.NOTE_UPDATE, {
          note_id: formData.id,
          title: formData.title,
          description: formData.description,
        });
        toast.success("Note updated successfully!");
        setAllNotes((prev) =>
          prev.map((note) => (note.id === formData.id ? formData : note))
        );
      } else {
        response = await postApi(API_ENDPOINTS.NOTE_CREATE, {
          title: formData.title,
          description: formData.description,
        });

        toast.success("Note added successfully!");
        if (response.data && response.data.note) {
          setAllNotes((prev) => [...prev, response.data.note]);
        } else {
          fetchAllNotes();
        }
      }
      setFormData({ id: null, title: "", description: "" });
    } catch (error) {
      console.error("Error saving note:", error);

      if (error.response && error.response.data) {
        const errorData = error.response.data.data;
        setErrors(errorData);
      } else {
        toast.error("Failed to save note.");
      }
    }
  };

  const handleDeleteNote = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This note will be permanently deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      try {
        await postApi(API_ENDPOINTS.NOTE_DELETE, { note_id: id });
        setAllNotes((prevNotes) => prevNotes.filter((note) => note.id !== id));
        Swal.fire("Deleted!", "Your note has been deleted.", "success");
      } catch (error) {
        console.error("Error deleting note:", error);
        toast.error("Failed to delete note.");
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({ id: null, title: "", description: "" });
    setErrors({});
  };

  const pastelColors = ["#FFFAE3", "#E3FFE3", "#E3F3FF", "#FFE3F3", "#FFF3E3"];

  return (
    <Modal
      title={
        <div
          className="flex items-center gap-2 pt-3 "
          style={{
            background:
              "linear-gradient(315deg, rgb(255, 214, 109) 0%, rgb(91, 86, 226) 74%)",
            color: "white",
            padding: "10px",
            borderRadius: "8px 8px 0 0",
            marginTop: "-16px",
            marginLeft: "-24px",
            marginRight: "-24px",
            marginBottom: "16px",
          }}
        >
          <i className="bi bi-journal-text" style={{ fontSize: "1.5rem" }}></i>
          <span style={{ fontWeight: "bold" }}>My Notes</span>
        </div>
      }
      open={showModal}
      onCancel={() => {
        resetForm();
        handleClose();
      }}
      width={700}
      footer={null}
      styles={{ body: { maxHeight: "70vh", overflow: "auto" } }}
    >
      <Spin spinning={isLoading}>
        {/* {Role === "Admin" && ( */}
          <div className="mb-4">
            <Form layout="vertical">
              <Form.Item
                label="Title"
                validateStatus={errors.title ? "error" : ""}
                help={errors.title}
              >
                <Input
                  className="mr-3 text-gray-700 text-sm font-bold mb-2"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter note title"
                />
              </Form.Item>
              <Form.Item
                label="Description"
                validateStatus={errors.description ? "error" : ""}
                help={errors.description}
              >
                <TextArea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter short description"
                  rows={4}
                />
              </Form.Item>

              <div className="flex justify-end gap-2 ">
                <Button
                  className="!border-2 !border-amber-400"
                  onClick={resetForm}
                >
                  Reset
                </Button>
                <Button
                  type="primary"
                  onClick={handleSaveNote}
                  className="!bg-gradient-to-r from-amber-300 to-indigo-600 hover:!from-amber-400 hover:!to-indigo-700"
                >
                  {formData.id ? "Update Note" : "Add Note"}
                </Button>
              </div>
            </Form>
          </div>
        {/* )} */}
        <div className="mt-1">
          <h3 className="text-lg font-semibold mb-3">My Notes</h3>

          {allNotes.length === 0 && !isLoading ? (
            <p className="text-center text-gray-500 py-4">
              No notes available.
            </p>
          ) : (
            <div
              className="custom-scrollbar"
              style={{
                maxHeight: Role === "Admin" ? "auto" : "600px",
                overflowY: "auto",

                padding: "4px",
              }}
            >
              {allNotes.map((note, index) => {
                const backgroundColor =
                  pastelColors[index % pastelColors.length];

                return (
                  <div
                    key={note.id}
                    style={{
                      backgroundColor,
                      padding: "12px",
                      borderRadius: "8px",
                      boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
                      marginBottom: "10px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontSize: "1rem",
                          fontWeight: "500",
                          color: "#000",
                          textTransform: "capitalize",
                          marginBottom: "4px",
                        }}
                      >
                        {note.title}
                      </div>
                      <div style={{ fontSize: "0.9rem", marginBottom: "4px" }}>
                        {note.description}
                      </div>
                      {note.content && (
                        <div style={{ fontSize: "0.85rem", color: "#555" }}>
                          {note.content}
                        </div>
                      )} 
                      <small
                        style={{
                          color: "#555",
                          display: "block",
                          marginTop: "4px",
                        }}
                      >
                        {new Date(
                          note.created_at || Date.now()
                        ).toLocaleString()}
                      </small>
                    </div>
                    {/* {Role === "Admin" && ( */}
                      <div className="flex gap-2">
                      <Tooltip placement="bottom" title="Edit" >
                        <button
                          onClick={() => handleEditNote(note)}
                          style={{ color: "#2575fc", cursor: "pointer" }}
                          className="p-1"
                        >
                          <Edit size={16} />
                        </button>
                        </Tooltip>
                        <Tooltip placement="bottom" title="Delete" >
                        <button
                          onClick={() => handleDeleteNote(note.id)}
                          style={{ color: "red", cursor: "pointer" }}
                          className="p-1 ms-2"
                        >
                          <Trash2 size={16} />
                        </button>
          </Tooltip>
                      
                      </div>
                    {/* )} */}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Spin>
    </Modal>
  );
}
