import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import React, { useRef, useState } from "react";

interface TaskFormProps {
  onAdd: (title: string, priority: "low" | "medium" | "high") => void;
  existingTasks: string[];
}

const TaskForm: React.FC<TaskFormProps> = ({ onAdd, existingTasks }) => {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // validate
    if (!title.trim()) {
      setError("Tên công việc không được bỏ trống");
      inputRef.current?.focus();
      return;
    }
    if (existingTasks.includes(title.trim().toLowerCase())) {
      setError("Tên công việc đã tồn tại");
      inputRef.current?.focus();
      return;
    }
    if (!priority) {
      setError("Phải chọn độ ưu tiên");
      return;
    }

    setError("");
    onAdd(title.trim(), priority);

    // reset input + focus lại
    setTitle("");
    setPriority("medium");
    inputRef.current?.focus();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex gap-4 items-center bg-white p-4 rounded-2xl shadow-md"
    >
      <TextField
        label="Công việc mới"
        variant="outlined"
        size="small"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={!!error}
        helperText={error}
        inputRef={inputRef}
        className="flex-1"
      />
      <FormControl size="small" className="w-36">
        <InputLabel>Ưu tiên</InputLabel>
        <Select
          value={priority}
          onChange={(e) =>
            setPriority(e.target.value as "low" | "medium" | "high")
          }
          label="Ưu tiên"
        >
          <MenuItem value="low">Thấp</MenuItem>
          <MenuItem value="medium">Trung bình</MenuItem>
          <MenuItem value="high">Cao</MenuItem>
        </Select>
      </FormControl>
      <Button type="submit" variant="contained" color="primary">
        Thêm
      </Button>
    </form>
  );
};

export default TaskForm;
