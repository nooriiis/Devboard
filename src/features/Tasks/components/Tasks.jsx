import "./Tasks.scss";
import Typography from "@mui/material/Typography";
import TasksTable from "./TasksTable.jsx";
import { Box } from "@mui/material";

export default function Tasks() {
  return (
    <>
      <Box className="table-info">
        <Typography variant="h2" color="text.primary">
          Tasks
        </Typography>
        <Typography variant="h6" sx={{ color: "text.secondary" }}>
          Track, manage and monitor tasks from testing to release.
        </Typography>
      </Box>
      <section className="table-container">
        <TasksTable />
      </section>
    </>
  );
}
