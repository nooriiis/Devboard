import "./Homepage.scss";
import { Divider, Paper } from "@mui/material";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import Typography from "@mui/material/Typography";
import { TASK_STATUS, TEST_STATUS } from "../Tasks/model/task.model.js";
import TasksTable from "../Tasks/components/TasksTable.jsx";
import Releases from "../Releases/components/Releases.jsx";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import { useEffect, useState } from "react";
import { getTasks } from "../Tasks/service/tasks.service.js";

// A method
const getPercentText = (count, total, label) => {
  if (total === 0) {
    return `0% ${label}`;
  }

  return `${Math.round((count / total) * 100)}% ${label}`;
};

export default function Homepage() {
  // In React, this creates state called tasks, initially an empty array, and a function setTasks to update it:
  const [tasks, setTasks] = useState([]); // In Angular -> tasks: Task[] = [];
  // These values does not need a state, because when tasks changes they change.
  const totalTasks = tasks.length;
  const notStartedTasks = tasks.filter(
    (task) => task.status === TASK_STATUS.NOT_STARTED,
  ).length;
  const doneTasks = tasks.filter(
    (task) => task.status === TASK_STATUS.DONE,
  ).length;
  const inProgressTasks = tasks.filter(
    (task) => task.status === TASK_STATUS.IN_PROGRESS,
  ).length;
  const failedTasks = tasks.filter(
    (task) => task.testStatus === TEST_STATUS.FAILED,
  ).length;

  const cards = [
    {
      title: "Total Tasks",
      value: totalTasks,
      text: "All tasks in your list",
      colorClass: "card-primary",
      icon: <AssignmentOutlinedIcon color="primary" fontSize="small" />,
    },
    {
      title: "Not Started",
      value: notStartedTasks,
      text: getPercentText(notStartedTasks, totalTasks, "not started"),
      colorClass: "card-disabled",
      icon: <AssignmentOutlinedIcon color="disabled" fontSize="small" />,
    },
    {
      title: "Done",
      value: doneTasks,
      text: getPercentText(doneTasks, totalTasks, "completed"),
      colorClass: "card-success",
      icon: <CheckCircleOutlineOutlinedIcon color="success" fontSize="small" />,
    },
    {
      title: "In Progress",
      value: inProgressTasks,
      text: getPercentText(inProgressTasks, totalTasks, "in progress"),
      colorClass: "card-warning",
      icon: <AccessTimeOutlinedIcon color="warning" fontSize="small" />,
    },
    {
      title: "Failed",
      value: failedTasks,
      text: getPercentText(failedTasks, totalTasks, "failed tests"),
      colorClass: "card-error",
      icon: <CancelOutlinedIcon color="error" fontSize="small" />,
    },
  ];

  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  useEffect(() => {
    getTasks()
      .then((loadedTasks) => {
        setTasks(Array.isArray(loadedTasks) ? loadedTasks : []);
      })
      .catch((error) => {
        console.log(error.message);
      });
  }, []);

  // JSX
  return (
    <main className="homepage">
      <section className="homepage-intro">
        <Typography
          component="h1"
          variant="h5"
          color="text.primary"
          sx={{ fontSize: "1.875rem" }}
        >
          Workspace
        </Typography>
        <Typography
          variant="body1"
          color="text.secondary"
          sx={{ fontSize: "1rem" }}
        >
          Tasks, releases and testing progress.
        </Typography>
      </section>

      <section className="cards">
        {cards.map((card) => (
          <Paper className={`card-body ${card.colorClass}`} key={card.title}>
            <div className="card">
              <div className="card-icon">{card.icon}</div>
              <div className="card-text">
                <Typography variant="body1" color="text.primary">
                  {card.title}
                </Typography>
                <Typography variant="h6" color="text.primary">
                  {card.value}
                </Typography>
                <Typography component="body2" color="text.secondary">
                  {card.text}
                </Typography>
              </div>
            </div>
          </Paper>
        ))}
      </section>

      <div className="tabs">
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="Tasks" />
          <Tab label="Releases" />
        </Tabs>

        <Divider orientation="horizontal" flexItem />

        <div className="tabs-body">
          {activeTab === 0 && <TasksTable />}
          {activeTab === 1 && <Releases />}
        </div>
      </div>
    </main>
  );
}
