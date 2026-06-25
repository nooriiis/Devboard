import "./Header.scss";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import CrueltyFreeIcon from "@mui/icons-material/CrueltyFree";
import { Button, Divider } from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Link from "@mui/material/Link";

export default function Header() {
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
          <CrueltyFreeIcon
            className="title-icon"
            sx={{
              color: "var(--accent)",
            }}
          />
          <Typography
            variant="h6"
            sx={{
              cursor: "pointer",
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
          sx={{ color: "var(--color-text-secondary)" }}
        >
          Tasks
        </Button>

        <div className="header-nav">
          <Button
            color="inherit"
            onClick={handleReleasesNavMenu}
            sx={{ color: "var(--color-text-secondary)" }}
          >
            Releases
          </Button>
        </div>
      </Toolbar>
    </AppBar>
  );
}
