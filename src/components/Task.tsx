import React, { useEffect, useState } from "react";
import axios from "axios";
import TaskForm from "./TaskForm";
import TaskItem from "./TaskItem";
import FilterControls from "./FilterControls";
import {
  CircularProgress,Dialog,DialogTitle,DialogContent,DialogActions,Button,TextField,FormControl,InputLabel,Select,MenuItem,
} from "@mui/material";

interface Task {
  id: number;
  title: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
}

const TaskApp: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [search, setSearch] = useState("");

  // modal delete
  const [openDelete, setOpenDelete] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  // modal edit
  const [openEdit, setOpenEdit] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPriority, setEditPriority] = useState<"low" | "medium" | "high">("medium");
  const [error, setError] = useState("");

  // lấy dữ liệu
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8080/tasks");
      setTasks(res.data);
    } finally {
      setLoading(false);
    }
  };

  // thêm task
  const handleAdd = async (title: string, priority: "low" | "medium" | "high") => {
    const newTask = { title, completed: false, priority };
    await axios.post("http://localhost:8080/tasks", newTask);
    fetchTasks();
  };

  // toggle completed
  const handleToggle = async (id: string) => {
    const task = tasks.find((t) => t.id === Number(id));
    if (!task) return;
    const updated = { ...task, completed: !task.completed };
    await axios.put(`http://localhost:8080/tasks/${id}`, updated);
    fetchTasks();
  };

  // mở modal delete
  const handleOpenDelete = (id: string) => {
    setDeleteId(Number(id));
    setOpenDelete(true);
  };

  const handleCancelDelete = () => {
    setOpenDelete(false);
    setDeleteId(null);
  };

  const handleConfirmDelete = async () => {
    if (deleteId !== null) {
      await axios.delete(`http://localhost:8080/tasks/${deleteId}`);
      fetchTasks();
      setOpenDelete(false);
      setDeleteId(null);
    }
  };

  // mở modal edit
  const handleOpenEdit = (task: Task) => {
    setEditTask(task);
    setEditTitle(task.title);
    setEditPriority(task.priority);
    setError("");
    setOpenEdit(true);
  };

  const handleCancelEdit = () => {
    setOpenEdit(false);
    setEditTask(null);
  };

  // xác nhận cập nhật
  const handleConfirmEdit = async () => {
    if (!editTask) return;
    if (!editTitle.trim()) {
      setError("Tên công việc không được bỏ trống");
      return;
    }
    if (
      tasks.some(
        (t) =>
          t.id !== editTask.id &&
          t.title.toLowerCase() === editTitle.trim().toLowerCase()
      )
    ) {
      setError("Tên công việc đã tồn tại");
      return;
    }
    if (!editPriority) {
      setError("Phải chọn độ ưu tiên");
      return;
    }

    const updated = {
      ...editTask,
      title: editTitle.trim(),
      priority: editPriority,
    };

    await axios.put(`http://localhost:8080/tasks/${editTask.id}`, updated);
    fetchTasks();
    setOpenEdit(false);
    setEditTask(null);
  };

  // lọc
  const filteredTasks = tasks.filter((t) => {
    const statusMatch =
      status === "all" ? true : status === "completed" ? t.completed : !t.completed;
    const priorityMatch = priority === "all" ? true : t.priority === priority;
    const searchMatch = t.title.toLowerCase().includes(search.toLowerCase());
    return statusMatch && priorityMatch && searchMatch;
  });

  return (
    <div>
      <TaskForm
        onAdd={handleAdd}
        existingTasks={tasks.map((t) => t.title.toLowerCase())}
      />

      <FilterControls
        status={status}
        priority={priority}
        search={search}
        onStatusChange={setStatus}
        onPriorityChange={setPriority}
        onSearchChange={setSearch}
      />
{loading ? (
  <div className="flex justify-center py-6">
    <CircularProgress />
  </div>
) : (
  <div>
    <h3 className="font-semibold mb-2">Danh sách công việc</h3>
    {filteredTasks.map((task) => (
      <TaskItem
        key={task.id}
        id={String(task.id)}
        title={task.title}
        completed={task.completed}
        priority={task.priority}
        onToggle={handleToggle}
        onDelete={handleOpenDelete}
        onEdit={() => handleOpenEdit(task)}
      />
    ))}
  </div>
)}


      {/* Modal xóa */}
      <Dialog open={openDelete} onClose={handleCancelDelete}>
        <DialogTitle>Bạn có chắc muốn xóa công việc này?</DialogTitle>
        <DialogActions>
          <Button onClick={handleCancelDelete}>Hủy</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Xóa
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal sửa */}
      <Dialog open={openEdit} onClose={handleCancelEdit}>
        <DialogTitle>Cập nhật công việc</DialogTitle>
        <DialogContent className="flex flex-col gap-4 mt-2">
          <TextField
            label="Tên công việc"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            error={!!error}
            helperText={error}
          />
          <FormControl>
            <InputLabel>Ưu tiên</InputLabel>
            <Select
              value={editPriority}
              onChange={(e) =>
                setEditPriority(e.target.value as "low" | "medium" | "high")
              }
            >
              <MenuItem value="low">Thấp</MenuItem>
              <MenuItem value="medium">Trung bình</MenuItem>
              <MenuItem value="high">Cao</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelEdit}>Hủy</Button>
          <Button onClick={handleConfirmEdit} variant="contained" color="primary">
            Cập nhật
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default TaskApp;
