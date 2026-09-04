import "./Header.scss";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { Button, Divider } from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Link from "@mui/material/Link";
import Logo from "../../assets/devboard_icon.png";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import { useState } from "react";

export default function Header() {
  const [darkMode, setDarkMode] = useState(true);

  const navigate = useNavigate();
  const handleTasksNavMenu = () => {
    navigate("/tasks");
  };

  const handleReleasesNavMenu = () => {
    navigate("/releases");
  };

  return (
    <AppBar position="static" component="header">
      <Toolbar className="header-toolbar">
        <section className="title">
          <img src={Logo} alt="Devboard" />
          <Typography
            variant="h6"
            sx={{
              cursor: "pointer",
              fontWeight: 500,
              fontSize: 22,
            }}
          >
            <Link component={RouterLink} to="/" underline="none">
              DevBoard
            </Link>
          </Typography>

          <Divider
            orientation="vertical"
            flexItem
            sx={{
              mr: 2,
            }}
          />
        </section>

        <Button
          color="inherit"
          onClick={handleTasksNavMenu}
          sx={{ color: "var(--color-text-secondary)", letterSpacing: "0.04em" }}
        >
          Tasks
        </Button>

        <div className="header-nav">
          <Button
            color="inherit"
            onClick={handleReleasesNavMenu}
            sx={{
              color: "var(--color-text-secondary)",
              letterSpacing: "0.04em",
            }}
          >
            Releases
          </Button>
        </div>

        <div className="theme-icon">
          {darkMode ? (
            <LightModeOutlinedIcon
              fontSize="medium"
              sx={{ cursor: "pointer" }}
              onClick={() => setDarkMode(false)}
            />
          ) : (
            <DarkModeOutlinedIcon
              fontSize="medium"
              sx={{ cursor: "pointer" }}
              onClick={() => setDarkMode(true)}
            />
          )}
        </div>
      </Toolbar>
    </AppBar>
  );
}
