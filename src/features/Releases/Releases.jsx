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
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import AddCircleOutlinedIcon from "@mui/icons-material/AddCircleOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import CancelIcon from "@mui/icons-material/Cancel";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import SaveIcon from "@mui/icons-material/Save";
import Chip from "@mui/material/Chip";
import {
  createRelease,
  loadSavedReleases,
  STORAGE_RELEASES,
} from "./model/release.model.js";

const STORAGE_TASKS = "tasks";
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const hasText = (value) => String(value ?? "").trim().length > 0;

const loadTasks = () => {
  try {
    const parsedTasks = JSON.parse(localStorage.getItem(STORAGE_TASKS) || "[]");

    return Array.isArray(parsedTasks) ? parsedTasks : [];
  } catch {
    return [];
  }
};

const formatDate = (date) => {
  const parsedDate = new Date(date);

  return Number.isNaN(parsedDate.getTime())
    ? "-"
    : dateFormatter.format(parsedDate);
};

export default function Releases() {
  const [releases, setReleases] = useState(loadSavedReleases);
  const [tasks] = useState(loadTasks);
  const [newReleaseName, setNewReleaseName] = useState("");
  const [editingReleaseId, setEditingReleaseId] = useState(null);
  const [editingReleaseName, setEditingReleaseName] = useState("");

  const taskCounts = useMemo(
    () =>
      tasks.reduce((counts, task) => {
        if (task.release) {
          counts[task.release] = (counts[task.release] || 0) + 1;
        }

        return counts;
      }, {}),
    [tasks],
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_RELEASES, JSON.stringify(releases));
  }, [releases]);

  const isDuplicateRelease = (name, ignoredId = null) =>
    releases.some(
      (release) =>
        release.id !== ignoredId &&
        release.name.toLowerCase() === name.trim().toLowerCase(),
    );

  const handleAddRelease = () => {
    const name = newReleaseName.trim();

    if (!hasText(name) || isDuplicateRelease(name)) {
      return;
    }

    setReleases((currentReleases) => [
      createRelease({ name }),
      ...currentReleases,
    ]);
    setNewReleaseName("");
  };

  const handleStartEdit = (release) => {
    setEditingReleaseId(release.id);
    setEditingReleaseName(release.name);
  };

  const handleSaveRelease = (id) => {
    const name = editingReleaseName.trim();

    if (!hasText(name) || isDuplicateRelease(name, id)) {
      return;
    }

    setReleases((currentReleases) =>
      currentReleases.map((release) =>
        release.id === id ? { ...release, name } : release,
      ),
    );
    setEditingReleaseId(null);
    setEditingReleaseName("");
  };

  const handleDeleteRelease = (id) => {
    if (taskCounts[id]) {
      return;
    }

    setReleases((currentReleases) =>
      currentReleases.filter((release) => release.id !== id),
    );
  };

  // JSX
  return (
    <main className="releases-body">
      <section className="releases-info">
        <Typography variant="h2">Releases</Typography>
        <Typography variant="h6" color="text.secondary">
          Manage releases that can be selected in tasks.
        </Typography>
      </section>

      <Paper className="releases-panel">
        <div className="releases-panel-title">
          <AddCircleOutlinedIcon color="primary" />
          <Typography variant="h6">Add New Release</Typography>
        </div>

        <div className="release-form">
          <TextField
            label="Release Name"
            placeholder="e.g. 26.3"
            value={newReleaseName}
            onChange={(event) => setNewReleaseName(event.target.value)}
            helperText="Enter a unique release identifier (e.g. 26.3, 26.4)"
          />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddRelease}
            disabled={
              !hasText(newReleaseName) || isDuplicateRelease(newReleaseName)
            }
          >
            Add Release
          </Button>
        </div>
      </Paper>

      <Paper className="releases-panel">
        <div className="releases-panel-title">
          <FormatListBulletedIcon color="primary" />
          <Typography variant="h6">Existing Releases</Typography>
        </div>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Release Name</TableCell>
                <TableCell>Tasks Using</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {releases.map((release) => {
                const taskCount = taskCounts[release.id] || 0;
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
                        <Chip label={release.name} color="primary" />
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
                            color="primary"
                            onClick={() => handleStartEdit(release)}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            color="error"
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
