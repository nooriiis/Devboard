import "./App.scss";
import Header from "./components/header/Header";
import { createTheme, ThemeProvider } from "@mui/material";
import { Route, Routes } from "react-router-dom";
import Releases from "./features/Releases/components/Releases.jsx";
import Homepage from "./features/Home/Homepage.jsx";
import TasksTable from "./features/Tasks/components/TasksTable.jsx";

const darkPalette = {
  mode: "dark",
  background: {
    default: "#0f1117",
    paper: "#151922",
  },
  primary: {
    main: "#3B82F6",
  },
  secondary: {
    main: "#60A5FA",
  },
  success: {
    main: "#4ADE80",
  },
  warning: {
    main: "#FACC15",
  },
  error: {
    main: "#F87171",
  },
  text: {
    primary: "#F3F4F6",
    secondary: "#AFB2B6",
    disabled: "#64748B",
  },
  divider: "rgba(148, 163, 184, 0.16)",
};

const lightPalette = {
  mode: "light",
};

const darkTheme = createTheme({
  palette: darkPalette,

  typography: {
    fontFamily: `"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
    h1: {
      fontWeight: 400,
      letterSpacing: "-0.02em",
    },
    h2: {
      fontWeight: 300,
      letterSpacing: "-0.02em",
    },
    h4: {
      fontWeight: 300,
      letterSpacing: "-0.02em",
    },
    h6: {
      fontWeight: 300,
      letterSpacing: "0.02em",
    },
    body1: {
      fontSize: "0.95rem",
    },
    body2: {
      fontSize: "0.85rem",
      color: "#afb2b6",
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
          boxShadow: "0 12px 30px rgba(59, 130, 246, 0.28)",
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
          color: "#afb2b6",
          fontWeight: 700,
          fontSize: "0.8rem",
        },
        body: {
          color: "#F3F4F6",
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
          <Route path="/tasks" element={<TasksTable />} />
          <Route path="/releases" element={<Releases />} />
        </Routes>
      </div>
    </ThemeProvider>
  );
}
