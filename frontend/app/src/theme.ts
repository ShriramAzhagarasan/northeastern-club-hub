import { createTheme } from "@mui/material/styles";

// Northeastern's palette: red, black and white, with two quiet neutrals.
export const brand = {
  red: "#C8102E",
  redDark: "#A50D25",
  black: "#000000",
  white: "#FFFFFF",
  concrete: "#EDEDED",
  line: "#D9D9D9",
  slate: "#5C5C5C",
} as const;

const family = `"Archivo", "Helvetica Neue", Arial, sans-serif`;

// Headlines use Archivo's condensed widths (athletic-lettering feel); body text stays normal width.
const display = {
  fontFamily: family,
  fontWeight: 800,
  fontStretch: "70%",
  letterSpacing: "-0.01em",
} as const;

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: brand.red, dark: brand.redDark, contrastText: brand.white },
    secondary: { main: brand.black, contrastText: brand.white },
    text: { primary: brand.black, secondary: brand.slate },
    background: { default: brand.white, paper: brand.white },
    divider: brand.line,
    error: { main: "#B00020" },
  },
  shape: { borderRadius: 4 },
  typography: {
    fontFamily: family,
    h1: { ...display, fontSize: "clamp(3rem, 8.5vw, 6.75rem)", lineHeight: 0.9 },
    h2: { ...display, fontSize: "clamp(2.25rem, 4.5vw, 3.25rem)", lineHeight: 0.95 },
    h3: { ...display, fontWeight: 750, fontStretch: "78%", fontSize: "1.875rem", lineHeight: 1.05 },
    h4: { fontWeight: 700, fontStretch: "85%", fontSize: "1.375rem", lineHeight: 1.15 },
    h5: { fontWeight: 700, fontSize: "1.125rem", lineHeight: 1.25 },
    h6: { fontWeight: 700, fontSize: "1rem", lineHeight: 1.3 },
    subtitle1: { fontSize: "1.125rem", lineHeight: 1.5 },
    body1: { fontSize: "1rem", lineHeight: 1.55 },
    body2: { fontSize: "0.875rem", lineHeight: 1.5 },
    button: { textTransform: "none", fontWeight: 650, letterSpacing: 0 },
    caption: { fontSize: "0.8125rem" },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: brand.white },
        "::selection": { backgroundColor: brand.red, color: brand.white },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 2, minHeight: 44, paddingInline: 20 },
        sizeSmall: { minHeight: 34, paddingInline: 12 },
        outlined: { borderWidth: 1.5, "&:hover": { borderWidth: 1.5 } },
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: {
          "&.Mui-focusVisible": { outline: `3px solid ${brand.red}`, outlineOffset: 2 },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 2, fontWeight: 600 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 2 },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: { borderRadius: 4 },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 8 },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { backgroundColor: brand.black, fontSize: "0.8125rem" },
      },
    },
  },
});
