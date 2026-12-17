import "./App.scss";
import Header from "./components/header/Header";
import { createTheme, GlobalStyles, ThemeProvider } from "@mui/material";
import { Route, Routes } from "react-router-dom";
import Releases from "./features/Releases/components/Releases.jsx";
import Homepage from "./features/Home/Homepage.jsx";
import TasksTable from "./features/Tasks/components/TasksTable.jsx";
import { useState } from "react";

const darkPalette = {
  mode: "dark",
  background: {
    default: "#10141B",
    paper: "#191F29",
  },
  primary: {
    main: "#CBD5E1",
  },
  secondary: {
    main: "#96A5B8",
  },
  success: {
    main: "#63D69A",
  },
  warning: {
    main: "#EFC467",
  },
  error: {
    main: "#F58C8C",
  },
  link: {
    main: "#86B5FF",
  },
  text: {
    primary: "#EDF1F6",
    secondary: "#ABB7C6",
    disabled: "#718096",
  },
  divider: "rgba(148, 163, 184, 0.16)",
};

const lightPalette = {
  mode: "light",
  background: {
    default: "#F4F6F9",
    paper: "#FFFFFF",
  },
  primary: {
    main: "#334155",
  },
  secondary: {
    main: "#59687A",
  },
  success: {
    main: "#197344",
  },
  warning: {
    main: "#895D0A",
  },
  error: {
    main: "#BE363B",
  },
  link: {
    main: "#2563EB",
  },
  text: {
    primary: "#1E293B",
    secondary: "#576678",
    disabled: "#8996A7",
  },
  divider: "#D7DFE8",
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
      color: "#ABB7C6",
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
          backgroundColor: "#191F29",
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
          boxShadow: "0 12px 30px rgba(9, 14, 22, 0.28)",
        },
      },
    },

    MuiTableHead: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.palette.background.paper,
        }),
      },
    },

    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: "rgba(148, 163, 184, 0.14)",
        },
        head: {
          color: "#ABB7C6",
          fontWeight: 700,
          fontSize: "0.8rem",
        },
        body: {
          color: darkPalette.text.primary,
          fontSize: "0.85rem",
        },
      },
    },

    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 10,
            backgroundColor: darkPalette.background.default,
          },
        },
      },
    },
  },
});

const lightTheme = createTheme({
  palette: lightPalette,

  typography: {
    fontFamily: `"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
    h1: { fontWeight: 400, letterSpacing: "-0.02em" },
    h2: { fontWeight: 300, letterSpacing: "-0.02em" },
    h4: { fontWeight: 700, letterSpacing: "-0.02em" },
    h6: { fontWeight: 700, letterSpacing: "0.02em" },
    body1: { fontSize: "0.95rem" },
    body2: { fontSize: "0.85rem" },
    button: { textTransform: "none", fontWeight: 700 },
  },

  shape: {
    borderRadius: 14,
  },

  components: {
    MuiAppBar: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          boxShadow: "0 1px 0 #D7DFE8",
          "& .MuiLink-root": {
            color: theme.palette.text.primary,
          },
          "& .header-brand": {
            fontWeight: 600,
            letterSpacing: "-0.02em",
          },
          "& .MuiDivider-root": {
            borderColor: theme.palette.divider,
          },
        }),
        colorPrimary: ({ theme }) => ({
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
        }),
      },
    },

    MuiPaper: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundImage: "none",
          backgroundColor: theme.palette.background.paper,
          border: `1px solid ${theme.palette.divider}`,
        }),
        elevation1: {
          boxShadow: "none",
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
          boxShadow: "0 8px 20px rgba(45, 59, 78, 0.14)",
        },
      },
    },

    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: "#EAF0F6",
        },
      },
    },

    MuiTableCell: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderColor: theme.palette.divider,
        }),
        head: ({ theme }) => ({
          color: theme.palette.text.secondary,
          fontWeight: 700,
          fontSize: "0.8rem",
        }),
        body: ({ theme }) => ({
          color: theme.palette.text.primary,
          fontSize: "0.85rem",
        }),
      },
    },

    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 10,
            backgroundColor: lightPalette.background.default,
          },
        },
      },
    },
  },
});

export default function App() {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <ThemeProvider theme={darkMode ? darkTheme : lightTheme}>
      <GlobalStyles
        styles={(theme) => ({
          ".App": {
            "--color-background": theme.palette.background.default,
            "--color-surface": theme.palette.background.paper,
            "--color-text-primary": theme.palette.text.primary,
            "--color-text-secondary": theme.palette.text.secondary,
            "--color-text-disabled": theme.palette.text.disabled,
            "--color-border": theme.palette.divider,
            "--color-primary": theme.palette.primary.main,
            "--color-secondary": theme.palette.secondary.main,
            "--color-success": theme.palette.success.main,
            "--color-warning": theme.palette.warning.main,
            "--color-error": theme.palette.error.main,
          },
        })}
      />
      <div className="App">
        <Header darkMode={darkMode} setDarkMode={setDarkMode} />
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/tasks" element={<TasksTable />} />
          <Route path="/releases" element={<Releases />} />
        </Routes>
      </div>
    </ThemeProvider>
  );
}
