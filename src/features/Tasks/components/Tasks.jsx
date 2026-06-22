import "./Tasks.css";
import Typography from "@mui/material/Typography";
import * as React from "react";
import TasksTable from "./TasksTable.jsx";
import { Box } from "@mui/material";

export default function Tasks() {
  return (
    <>
      <Box className="table-info">
        <Typography
          variant="h2"
          sx={{
            color: "var(--color-text-primary)",
          }}
        >
          To Do
        </Typography>
        <Typography
          variant="h6"
          sx={{
            color: "var(--color-text-secondary)",
          }}
        >
          Track, manage and monitor tasks from testing to release.
        </Typography>
      </Box>
      <section className="table-container">
        <TasksTable />
      </section>
    </>
  );
}
