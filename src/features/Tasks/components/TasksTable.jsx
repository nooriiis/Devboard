import "./Tasks.scss";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
} from "@mui/material";
import IconButton from "@mui/material/IconButton";
import SaveIcon from "@mui/icons-material/Save";
import SaveAsIcon from "@mui/icons-material/SaveAs";
import CancelIcon from "@mui/icons-material/Cancel";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MenuItem from "@mui/material/MenuItem";
import AddIcon from "@mui/icons-material/Add";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import LaunchSharpIcon from "@mui/icons-material/LaunchSharp";
import Chip from "@mui/material/Chip";
import Link from "@mui/material/Link";
import InputAdornment from "@mui/material/InputAdornment";
import { getReleases } from "../../Releases/service/releases.service.js";
import { REGION, TEST_STATUS, TASK_STATUS } from "../model/task.model.js";
import { createTask as createTaskModel } from "../model/task.model.js";
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from "../service/tasks.service.js";

const hasText = (value) => String(value ?? "").trim().length > 0;

const isTaskValid = (task) =>
  hasText(task.taskNumber) &&
  hasText(task.title) &&
  hasText(task.link) &&
  hasText(task.region);

// JS
export default function TasksTable() {
  const [tasks, setTasks] = useState([]);
  const [editingRowId, setEditingRowId] = useState(null);
  const [editingTaskSnapshot, setEditingTaskSnapshot] = useState(null);
  const [draftRowId, setDraftRowId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState({
    field: "taskNumber",
    direction: "asc",
  });
  const [taskIdPendingDelete, setTaskIdPendingDelete] = useState(null);
  const [releases, setReleases] = useState([]);

  useEffect(() => {
    getReleases()
      .then(setReleases)
      .catch(() => setReleases([]));
  }, []);

  useEffect(() => {
    getTasks()
      .then((loadedTasks) => {
        setTasks(Array.isArray(loadedTasks) ? loadedTasks : []);
      })
      .catch((error) => {
        console.log(error.message);
      });
  }, []);

  const handleAddRow = () => {
    const newTask = createTaskModel();

    setTasks((prevTasks) => [...prevTasks, newTask]);
    setEditingRowId(newTask.id);
    setEditingTaskSnapshot(null);
    setDraftRowId(newTask.id);
  };

  const handleEditRow = (task) => {
    setEditingRowId(task.id);
    setEditingTaskSnapshot(task);
  };

  const handleSaveRow = async (task) => {
    const isValid = isTaskValid(task);

    if (!isValid) {
      return;
    }

    try {
      const savedTask =
        draftRowId === task.id
          ? await createTask(task)
          : await updateTask(task.id, task);

      setTasks((prevTasks) =>
        prevTasks.map((currentTask) =>
          currentTask.id === task.id ? savedTask : currentTask,
        ),
      );
      setEditingRowId(null);
      setEditingTaskSnapshot(null);
      setDraftRowId((currentDraftRowId) =>
        currentDraftRowId === task.id ? null : currentDraftRowId,
      );
    } catch (error) {
      console.log(error.message);
    }
  };

  const handleDeleteRow = (id) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
    setEditingRowId((currentEditingRowId) =>
      currentEditingRowId === id ? null : currentEditingRowId,
    );
    setEditingTaskSnapshot((currentSnapshot) =>
      currentSnapshot?.id === id ? null : currentSnapshot,
    );
    setDraftRowId((currentDraftRowId) =>
      currentDraftRowId === id ? null : currentDraftRowId,
    );
  };

  const handleConfirmDeleteRow = async () => {
    if (taskIdPendingDelete === null) {
      return;
    }

    const id = taskIdPendingDelete;

    try {
      if (draftRowId !== id) {
        await deleteTask(id);
      }

      handleDeleteRow(id);
      setTaskIdPendingDelete(null);
    } catch (error) {
      console.log(error.message);
    }
  };

  const handleCancelRow = (id) => {
    if (draftRowId === id) {
      setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
    } else if (editingTaskSnapshot?.id === id) {
      setTasks((prevTasks) =>
        prevTasks.map((task) => (task.id === id ? editingTaskSnapshot : task)),
      );
    }

    setEditingRowId(null);
    setEditingTaskSnapshot(null);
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

  const getReleaseName = useCallback(
    (releaseId) =>
      releases.find((release) => release.id === releaseId)?.name || "-",
    [releases],
  );

  const getTaskColumnValue = useCallback(
    (task, field) => {
      if (field === "release") {
        return task.release ? getReleaseName(task.release) : "N/A";
      }

      return task[field] || "";
    },
    [getReleaseName],
  );

  const getTaskSearchValues = useCallback(
    (task) => [
      task.taskNumber,
      task.title,
      task.link,
      getTaskColumnValue(task, "release"),
      task.region,
      task.status,
      task.testStatus,
      task.dateTested,
      task.comment,
    ],
    [getTaskColumnValue],
  );

  const visibleTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filteredTasks = normalizedQuery
      ? tasks.filter((task) =>
          getTaskSearchValues(task).some((value) =>
            String(value).toLowerCase().includes(normalizedQuery),
          ),
        )
      : tasks;

    const sortedTasks = [...filteredTasks].sort((firstTask, secondTask) => {
      const firstValue = String(
        getTaskColumnValue(firstTask, sortConfig.field),
      );
      const secondValue = String(
        getTaskColumnValue(secondTask, sortConfig.field),
      );
      const result = firstValue.localeCompare(secondValue, undefined, {
        numeric: true,
        sensitivity: "base",
      });

      return sortConfig.direction === "asc" ? result : -result;
    });

    if (draftRowId !== null) {
      const draftTask = sortedTasks.find((task) => task.id === draftRowId);

      return draftTask
        ? [draftTask, ...sortedTasks.filter((task) => task.id !== draftRowId)]
        : sortedTasks;
    }

    return sortedTasks;
  }, [
    draftRowId,
    getTaskColumnValue,
    getTaskSearchValues,
    searchQuery,
    sortConfig,
    tasks,
  ]);

  const handleSort = (field) => {
    setSortConfig((currentSort) => ({
      field,
      direction:
        currentSort.field === field && currentSort.direction === "asc"
          ? "desc"
          : "asc",
    }));
  };

  const renderSortLabel = (field, label) => (
    <TableSortLabel
      active={sortConfig.field === field}
      direction={sortConfig.field === field ? sortConfig.direction : "asc"}
      onClick={() => handleSort(field)}
    >
      {label}
    </TableSortLabel>
  );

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
        <Paper className="tasks-panel">
          <div className="tasks-table-actions">
            <TextField
              className="tasks-search"
              size="small"
              placeholder="Search..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlinedIcon
                        fontSize="small"
                        sx={{ color: "text.secondary" }}
                      />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Button
              variant="outlined"
              size="small"
              startIcon={<AddIcon />}
              onClick={handleAddRow}
              disabled={editingRowId !== null}
              sx={{
                color: "var(--color-text-primary)",
                borderColor: "var(--text)",
                "&:hover": {
                  borderColor: "var(--color-border)",
                },
              }}
            >
              Add Row
            </Button>
          </div>

          <TableContainer className="workspace-table-scroll">
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>
                    {renderSortLabel("taskNumber", "Task Number")}
                  </TableCell>
                  <TableCell>{renderSortLabel("title", "Title")}</TableCell>
                  <TableCell>{renderSortLabel("link", "Link")}</TableCell>
                  <TableCell>{renderSortLabel("release", "Release")}</TableCell>
                  <TableCell>{renderSortLabel("region", "Region")}</TableCell>
                  <TableCell>{renderSortLabel("status", "Status")}</TableCell>
                  <TableCell>
                    {renderSortLabel("testStatus", "Test Status")}
                  </TableCell>
                  <TableCell>
                    {renderSortLabel("dateTested", "Date Tested")}
                  </TableCell>
                  <TableCell>{renderSortLabel("comment", "Comment")}</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {visibleTasks.map((task) => (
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
                            color: "link.main",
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
                          value={task.release}
                          onChange={(e) =>
                            handleChange(task.id, "release", e.target.value)
                          }
                        >
                          <MenuItem value="">
                            <em>Select</em>
                          </MenuItem>
                          {releases.map((release) => (
                            <MenuItem key={release.id} value={release.id}>
                              {release.name}
                            </MenuItem>
                          ))}
                        </TextField>
                      ) : (
                        <Chip
                          label={
                            task.release ? getReleaseName(task.release) : "N/A"
                          }
                          size="small"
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
                            color="secondary"
                            onClick={() => handleEditRow(task)}
                          >
                            <EditIcon />
                          </IconButton>

                          <IconButton
                            color="secondary"
                            onClick={() => setTaskIdPendingDelete(task.id)}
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

          <div className="tasks-total">
            <span>Total tasks</span>
            <strong>{tasks.length}</strong>
          </div>
        </Paper>
      </section>

      <Dialog
        open={taskIdPendingDelete !== null}
        onClose={() => setTaskIdPendingDelete(null)}
        aria-labelledby="delete-task-dialog-title"
        aria-describedby="delete-task-dialog-description"
      >
        <DialogTitle id="delete-task-dialog-title">Delete task?</DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-task-dialog-description">
            Are you sure you want to delete this task? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            color="secondary"
            onClick={() => setTaskIdPendingDelete(null)}
          >
            Cancel
          </Button>
          <Button
            color="primary"
            variant="contained"
            onClick={handleConfirmDeleteRow}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
