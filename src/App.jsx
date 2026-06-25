import "./App.scss";
import Header from "./components/header/Header";
import { createTheme, ThemeProvider } from "@mui/material";

import Tasks from "./features/Tasks/components/Tasks.jsx";
import { Route, Routes } from "react-router-dom";
import Releases from "./features/Releases/Releases.jsx";
import Homepage from "./features/Home/Homepage.jsx";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: "#0f1117",
      paper: "#151922",
    },
    primary: {
      main: "#3b82f6",
    },
    secondary: {
      main: "#60a5fa",
    },
    success: {
      main: "#4ade80",
    },
    warning: {
      main: "#facc15",
    },
    error: {
      main: "#f87171",
    },
    text: {
      primary: "#f8fafc",
      secondary: "#94a3b8",
      disabled: "#64748b",
    },
    divider: "rgba(148, 163, 184, 0.16)",
  },

  typography: {
    fontFamily: `"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
    h1: {
      fontSize: "3rem",
      fontWeight: 700,
      letterSpacing: "-0.04em",
    },
    h4: {
      fontSize: "2rem",
      fontWeight: 600,
      letterSpacing: "-0.04em",
    },
    h6: {
      fontWeight: 600,
      letterSpacing: "-0.02em",
    },
    body1: {
      fontSize: "0.95rem",
    },
    body2: {
      fontSize: "0.85rem",
      color: "#94a3b8",
    },
    button: {
      textTransform: "none",
      fontWeight: 700,
    },
  },

  shape: {
    borderRadius: 14,
  },

  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backgroundColor: "#151922",
          border: "1px solid rgba(148, 163, 184, 0.14)",
        },
      },
    },

    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          paddingInline: 18,
        },
        containedPrimary: {
          boxShadow: "0 12px 30px rgba(124, 92, 255, 0.35)",
        },
      },
    },

    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: "#1d2128",
        },
      },
    },

    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: "rgba(148, 163, 184, 0.14)",
        },
        head: {
          color: "#cbd5e1",
          fontWeight: 700,
          fontSize: "0.8rem",
        },
        body: {
          color: "#f8fafc",
          fontSize: "0.85rem",
        },
      },
    },

    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 10,
            backgroundColor: "rgba(15, 17, 23, 0.65)",
          },
        },
      },
    },
  },
});

export default function App() {
  return (
    <ThemeProvider theme={darkTheme}>
      <div className="App">
        <Header />
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/releases" element={<Releases />} />
        </Routes>
      </div>
    </ThemeProvider>
  );
}
