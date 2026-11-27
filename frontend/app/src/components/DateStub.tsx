import { Box } from "@mui/material";
import { stubParts } from "../lib/dates";
import { brand } from "../theme";

interface DateStubProps {
  date: string;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: { w: 48, day: "1.5rem", month: "0.75rem" },
  md: { w: 60, day: "2rem", month: "0.8125rem" },
  lg: { w: 76, day: "2.75rem", month: "0.9375rem" },
};

// The red ticket stub that marks every event's date.
const DateStub = ({ date, size = "md" }: DateStubProps) => {
  const { month, day } = stubParts(date);
  const s = sizes[size];
  return (
    <Box
      aria-hidden
      sx={{
        width: s.w,
        flexShrink: 0,
        bgcolor: brand.red,
        color: brand.white,
        textAlign: "center",
        py: size === "sm" ? 0.5 : 0.75,
        lineHeight: 1,
      }}
    >
      <Box sx={{ fontSize: s.month, fontWeight: 600, lineHeight: 1.2 }}>{month}</Box>
      <Box sx={{ fontSize: s.day, fontWeight: 800, fontStretch: "70%", lineHeight: 1 }}>{day}</Box>
    </Box>
  );
};

export default DateStub;
