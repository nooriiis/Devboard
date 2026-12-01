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
  background: {
    default: "#F3F6FB",
    paper: "#FFFFFF",
  },
  primary: {
    main: "#1677FF",
  },
  secondary: {
    main: "#2563EB",
  },
  success: {
    main: "#16A34A",
  },
  warning: {
    main: "#D99000",
  },
  error: {
    main: "#DC2626",
  },
  text: {
    primary: "#1E293B",
    secondary: "#64748B",
    disabled: "#94A3B8",
  },
  divider: "#DCE4EF",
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
          color: "#afb2b6",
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
          boxShadow: "0 1px 0 #DCE4EF",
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

    MuiChip: {
      styleOverrides: {
        colorSuccess: {
          backgroundColor: "#DCFCE7",
          color: "#15803D",
        },
        colorWarning: {
          backgroundColor: "#FEF3C7",
          color: "#A16207",
        },
        colorError: {
          backgroundColor: "#FEE2E2",
          color: "#B91C1C",
        },
        colorPrimary: {
          backgroundColor: "#DBEAFE",
          color: "#1D4ED8",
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
          boxShadow: "0 8px 20px rgba(59, 130, 246, 0.18)",
        },
      },
    },

    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: "#EDF3FA",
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
            "--color-accent": theme.palette.primary.main,
            "--color-accent-blue": theme.palette.secondary.main,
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
