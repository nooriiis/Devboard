import "./Tasks.css";
import { useEffect, useState } from "react";
import {
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Toolbar,
  TextField,
} from "@mui/material";
import IconButton from "@mui/material/IconButton";
import SaveIcon from "@mui/icons-material/Save";
import SaveAsIcon from "@mui/icons-material/SaveAs";
import CancelIcon from "@mui/icons-material/Cancel";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import Typography from "@mui/material/Typography";
import MenuItem from "@mui/material/MenuItem";
import AddIcon from "@mui/icons-material/Add";
import LaunchSharpIcon from "@mui/icons-material/LaunchSharp";
import Chip from "@mui/material/Chip";
import Link from "@mui/material/Link";
import {
  createTask,
  REGION,
  TEST_STATUS,
  TASK_STATUS,
} from "../model/task.model.js";

const STORAGE_TASKS = "tasks";
const STORAGE_RELEASES = "releases";

const isTaskValid = (task) =>
  hasText(task.taskNumber) &&
  hasText(task.title) &&
  hasText(task.link) &&
  hasText(task.region);

const hasText = (value) => String(value ?? "").trim().length > 0;

const loadSavedTasks = () => {
  const savedTasks = localStorage.getItem(STORAGE_TASKS);

  if (!savedTasks) {
    return [];
  }

  try {
    const parsedTasks = JSON.parse(savedTasks);

    if (!Array.isArray(parsedTasks)) {
      return [];
    }

    return parsedTasks.map((task) => createTask(task)).filter(isTaskValid);
  } catch {
    return [];
  }
};

function TableToolbar({ isAddDisabled, onAddRow }) {
  return (
    <Toolbar
      sx={{
        display: "flex",
        justifyContent: "space-between",
        borderBottom: "1px solid",
        borderColor: "divider",
        backgroundColor: "#3a3a3a",
      }}
    >
      <Typography
        variant="h6"
        sx={{
          color: "var(--color-text-primary)",
        }}
      >
        Tasks
      </Typography>

      <Button
        variant="outlined"
        onClick={onAddRow}
        disabled={isAddDisabled}
        sx={{ color: "var(--color-text-secondary)" }}
      >
        <AddIcon></AddIcon>
        Add Row
      </Button>
    </Toolbar>
  );
}

// JS
export default function TasksTable() {
  const [tasks, setTasks] = useState(loadSavedTasks);
  const [editingRowId, setEditingRowId] = useState(null);
  const [draftRowId, setDraftRowId] = useState(null);

  const [releases, setReleases] = useState(() => {
    const savedReleases = localStorage.getItem(STORAGE_RELEASES);

    return savedReleases ? JSON.parse(savedReleases) : [];
  });

  useEffect(() => {
    const tasksToSave =
      draftRowId === null
        ? tasks
        : tasks.filter((task) => task.id !== draftRowId);

    localStorage.setItem(STORAGE_TASKS, JSON.stringify(tasksToSave));
  }, [draftRowId, tasks]);

  const handleAddRow = () => {
    const newTask = createTask();

    setTasks((prevTasks) => [...prevTasks, newTask]);
    setEditingRowId(newTask.id);
    setDraftRowId(newTask.id);
  };

  const handleSaveRow = (task) => {
    const isValid = isTaskValid(task);

    if (!isValid) {
      return;
    }

    setEditingRowId(null);
    setDraftRowId((currentDraftRowId) =>
      currentDraftRowId === task.id ? null : currentDraftRowId,
    );
  };

  const handleDeleteRow = (id) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
    setDraftRowId((currentDraftRowId) =>
      currentDraftRowId === id ? null : currentDraftRowId,
    );
  };

  const handleCancelRow = (id) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
    setEditingRowId(null);
    setDraftRowId((currentDraftRowId) =>
      currentDraftRowId === id ? null : currentDraftRowId,
    );
  };

  const getStatusColor = (status) => {
    if (status === TASK_STATUS.DONE) return "success";
    if (status === TASK_STATUS.IN_PROGRESS) return "warning";
    return "default";
  };

  const getTestStatusColor = (status) => {
    if (status === TEST_STATUS.PASSED) return "success";
    if (status === TEST_STATUS.FAILED) return "error";
    return "default";
  };

  const handleChange = (id, field, value) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id ? { ...task, [field]: value } : task,
      ),
    );
  };

  // JSX
  return (
    <>
      <section>
        <TableToolbar
          isAddDisabled={editingRowId !== null}
          onAddRow={handleAddRow}
        />
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Task Number</TableCell>
                <TableCell>Title</TableCell>
                <TableCell>Link</TableCell>
                <TableCell>Release</TableCell>
                <TableCell>Region</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Test Status</TableCell>
                <TableCell>Date Tested</TableCell>
                <TableCell>Comment</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell>
                    {editingRowId === task.id ? (
                      <TextField
                        size="small"
                        value={task.taskNumber}
                        onChange={(e) =>
                          handleChange(task.id, "taskNumber", e.target.value)
                        }
                      />
                    ) : (
                      task.taskNumber
                    )}
                  </TableCell>

                  <TableCell>
                    {editingRowId === task.id ? (
                      <TextField
                        size="small"
                        value={task.title}
                        onChange={(e) =>
                          handleChange(task.id, "title", e.target.value)
                        }
                      />
                    ) : (
                      task.title
                    )}
                  </TableCell>

                  <TableCell>
                    {editingRowId === task.id ? (
                      <TextField
                        size="small"
                        value={task.link}
                        onChange={(e) =>
                          handleChange(task.id, "link", e.target.value)
                        }
                      />
                    ) : (
                      <Link
                        href={task.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="none"
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.5,
                          color: "primary.main",
                          fontWeight: 600,
                        }}
                      >
                        {task.taskNumber}
                        <LaunchSharpIcon fontSize="small" />
                      </Link>
                    )}
                  </TableCell>

                  <TableCell>
                    {editingRowId === task.id ? (
                      <TextField
                        select
                        size="small"
                        value={task.region}
                        onChange={(e) =>
                          handleChange(task.id, "region", e.target.value)
                        }
                      >
                        <MenuItem value="">
                          <em>Select</em>
                        </MenuItem>
                        <MenuItem value={REGION.SEU_SAS}>SEU & SAS</MenuItem>
                        <MenuItem value={REGION.SEU}>SEU</MenuItem>
                        <MenuItem value={REGION.SAS}>SAS</MenuItem>
                      </TextField>
                    ) : (
                      <Chip
                        label={task.region}
                        size="small"
                        color="primary"
                        variant="outlined"
                        sx={{ fontWeight: 600 }}
                      />
                    )}
                  </TableCell>

                  <TableCell>
                    {editingRowId === task.id ? (
                      <TextField
                        select
                        size="small"
                        value={task.status}
                        onChange={(e) =>
                          handleChange(task.id, "status", e.target.value)
                        }
                      >
                        <MenuItem value={TASK_STATUS.NOT_STARTED}>
                          Not started
                        </MenuItem>
                        <MenuItem value={TASK_STATUS.IN_PROGRESS}>
                          In progress
                        </MenuItem>
                        <MenuItem value={TASK_STATUS.DONE}>Done</MenuItem>
                      </TextField>
                    ) : (
                      <Chip
                        label={task.status}
                        size="small"
                        color={getStatusColor(task.status)}
                        sx={{
                          fontWeight: 600,
                          minWidth: 110,
                        }}
                      />
                    )}
                  </TableCell>

                  <TableCell>
                    {editingRowId === task.id ? (
                      <TextField
                        select
                        size="small"
                        value={task.testStatus}
                        onChange={(e) =>
                          handleChange(task.id, "testStatus", e.target.value)
                        }
                      >
                        <MenuItem value={TEST_STATUS.NOT_TESTED}>
                          Not tested
                        </MenuItem>
                        <MenuItem value={TEST_STATUS.PASSED}>Passed</MenuItem>
                        <MenuItem value={TEST_STATUS.FAILED}>Failed</MenuItem>
                      </TextField>
                    ) : (
                      <Chip
                        label={task.testStatus}
                        size="small"
                        color={getTestStatusColor(task.testStatus)}
                        sx={{
                          fontWeight: 600,
                          minWidth: 110,
                        }}
                      />
                    )}
                  </TableCell>

                  <TableCell>
                    {editingRowId === task.id ? (
                      <TextField
                        size="small"
                        type="date"
                        value={task.dateTested}
                        onChange={(e) =>
                          handleChange(task.id, "dateTested", e.target.value)
                        }
                      />
                    ) : (
                      task.dateTested || "-"
                    )}
                  </TableCell>

                  <TableCell>
                    {editingRowId === task.id ? (
                      <TextField
                        size="small"
                        value={task.comment}
                        onChange={(e) =>
                          handleChange(task.id, "comment", e.target.value)
                        }
                      />
                    ) : (
                      task.comment || "-"
                    )}
                  </TableCell>

                  <TableCell>
                    {editingRowId === task.id ? (
                      <>
                        <IconButton
                          color={isTaskValid(task) ? "primary" : "default"}
                          onClick={() => handleSaveRow(task)}
                          disabled={!isTaskValid(task)}
                        >
                          {isTaskValid(task) ? <SaveIcon /> : <SaveAsIcon />}
                        </IconButton>

                        <IconButton
                          color="error"
                          onClick={() => handleCancelRow(task.id)}
                        >
                          <CancelIcon />
                        </IconButton>
                      </>
                    ) : (
                      <>
                        <IconButton
                          color="primary"
                          onClick={() => setEditingRowId(task.id)}
                        >
                          <EditIcon />
                        </IconButton>

                        <IconButton
                          color="error"
                          onClick={() => handleDeleteRow(task.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </section>
    </>
  );
}
