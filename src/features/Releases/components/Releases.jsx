import "./Releases.scss";
import { useEffect, useMemo, useState } from "react";
import {
  Button,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import CancelIcon from "@mui/icons-material/Cancel";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import SaveIcon from "@mui/icons-material/Save";
import Chip from "@mui/material/Chip";
import {
  createRelease,
  deleteRelease,
  getReleases,
  updateRelease,
} from "../service/releases.service.js";
import { getTasks } from "../../Tasks/service/tasks.service.js";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const hasText = (value) => String(value ?? "").trim().length > 0;

const formatDate = (date) => {
  const parsedDate = new Date(date);

  return Number.isNaN(parsedDate.getTime())
    ? "-"
    : dateFormatter.format(parsedDate);
};

export default function Releases() {
  const [tasks, setTasks] = useState([]);
  const [releases, setReleases] = useState([]);
  const [newReleaseName, setNewReleaseName] = useState("");
  const [editingReleaseId, setEditingReleaseId] = useState(null);
  const [editingReleaseName, setEditingReleaseName] = useState("");
  const [isLoadingReleases, setIsLoadingReleases] = useState(true);
  const [releaseError, setReleaseError] = useState("");

  const taskCounts = useMemo(
    () =>
      tasks.reduce((counts, task) => {
        const releaseKey = task.release;

        if (releaseKey) {
          counts[releaseKey] = (counts[releaseKey] || 0) + 1;
        }

        return counts;
      }, {}),
    [tasks],
  );

  useEffect(() => {
    getReleases()
      .then((loadedReleases) => {
        setReleases(Array.isArray(loadedReleases) ? loadedReleases : []);
        setReleaseError("");
      })
      .catch((error) => {
        setReleaseError(error.message || "Could not load releases.");
      })
      .finally(() => setIsLoadingReleases(false));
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

  const isDuplicateRelease = (name, ignoredId = null) =>
    releases.some(
      (release) =>
        release.id !== ignoredId &&
        release.name.toLowerCase() === name.trim().toLowerCase(),
    );

  const handleAddRelease = async () => {
    const name = newReleaseName.trim();

    if (!hasText(name) || isDuplicateRelease(name)) {
      return;
    }

    try {
      const release = await createRelease(name);

      setReleases((currentReleases) => [release, ...currentReleases]);
      setNewReleaseName("");
      setReleaseError("");
    } catch (error) {
      setReleaseError(error.message || "Could not save release.");
    }
  };

  const handleStartEdit = (release) => {
    setEditingReleaseId(release.id);
    setEditingReleaseName(release.name);
  };

  const handleSaveRelease = async (id) => {
    const name = editingReleaseName.trim();

    if (!hasText(name) || isDuplicateRelease(name, id)) {
      return;
    }

    try {
      const updatedRelease = await updateRelease(id, name);

      setReleases((currentReleases) =>
        currentReleases.map((release) =>
          release.id === id ? updatedRelease : release,
        ),
      );
      setEditingReleaseId(null);
      setEditingReleaseName("");
      setReleaseError("");
    } catch (error) {
      setReleaseError(error.message || "Could not update release.");
    }
  };

  const handleDeleteRelease = async (id) => {
    if (taskCounts[id]) {
      return;
    }

    try {
      await deleteRelease(id);

      setReleases((currentReleases) =>
        currentReleases.filter((release) => release.id !== id),
      );
      setReleaseError("");
    } catch (error) {
      setReleaseError(error.message || "Could not delete release.");
    }
  };

  // JSX
  return (
    <main className="releases-body">
      <Paper className="releases-panel">
        <div className="release-form">
          <TextField
            label="Release Name"
            placeholder="e.g. 26.3"
            size="small"
            value={newReleaseName}
            onChange={(event) => setNewReleaseName(event.target.value)}
          />
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={handleAddRelease}
            disabled={
              !hasText(newReleaseName) || isDuplicateRelease(newReleaseName)
            }
          >
            Add Release
          </Button>
        </div>

        {releaseError ? (
          <div className="release-error" role="alert">
            {releaseError}
          </div>
        ) : null}

        <TableContainer className="workspace-table-scroll">
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Release Name</TableCell>
                <TableCell>Tasks Using</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoadingReleases ? (
                <TableRow>
                  <TableCell colSpan={4}>Loading releases...</TableCell>
                </TableRow>
              ) : null}
              {!isLoadingReleases && releases.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>No releases found.</TableCell>
                </TableRow>
              ) : null}
              {releases.map((release) => {
                const taskCount =
                  taskCounts[release.id] || taskCounts[release.name] || 0;
                const isEditing = editingReleaseId === release.id;

                return (
                  <TableRow key={release.id}>
                    <TableCell>
                      {isEditing ? (
                        <TextField
                          size="small"
                          value={editingReleaseName}
                          onChange={(event) =>
                            setEditingReleaseName(event.target.value)
                          }
                        />
                      ) : (
                        <Chip
                          label={release.name}
                          color="primary"
                          sx={{ fontWeight: 600 }}
                        />
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="release-meta">
                        <AssignmentOutlinedIcon fontSize="small" />
                        {taskCount} {taskCount === 1 ? "task" : "tasks"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="release-meta">
                        <CalendarTodayOutlinedIcon fontSize="small" />
                        {formatDate(release.createdAt)}
                      </span>
                    </TableCell>
                    <TableCell align="right">
                      {isEditing ? (
                        <>
                          <IconButton
                            color="primary"
                            onClick={() => handleSaveRelease(release.id)}
                            disabled={
                              !hasText(editingReleaseName) ||
                              isDuplicateRelease(editingReleaseName, release.id)
                            }
                          >
                            <SaveIcon />
                          </IconButton>
                          <IconButton
                            color="error"
                            onClick={() => setEditingReleaseId(null)}
                          >
                            <CancelIcon />
                          </IconButton>
                        </>
                      ) : (
                        <>
                          <IconButton
                            color="secondary"
                            onClick={() => handleStartEdit(release)}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            color="secondary"
                            disabled={taskCount > 0}
                            onClick={() => handleDeleteRelease(release.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        <div className="release-note">
          <InfoOutlinedIcon fontSize="small" />
          You cannot delete a release that is currently used by tasks.
        </div>
      </Paper>
    </main>
  );
}
