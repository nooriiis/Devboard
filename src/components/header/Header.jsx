import "./Header.scss";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { Divider } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import Link from "@mui/material/Link";
import Logo from "../../assets/devboard_icon.png";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";

export default function Header({ darkMode, setDarkMode }) {
  // JSX
  return (
    <AppBar position="static" component="header" className="header">
      <Toolbar className="header-toolbar">
        <section className="title">
          <img className="header-logo" src={Logo} alt="Devboard" />
          <Typography
            className="header-brand"
            variant="h6"
            sx={{
              cursor: "pointer",
              fontWeight: 400,
              fontSize: 18,
            }}
          >
            <Link component={RouterLink} to="/" underline="none">
              DevBoard
            </Link>
          </Typography>

          <Divider orientation="vertical" flexItem />
        </section>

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
