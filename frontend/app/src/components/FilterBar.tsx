import { Box, Button, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { categories } from "../lib/campus";
import { rangeError, type FilterState } from "../lib/filters";
import { brand } from "../theme";

interface FilterBarProps {
  value: FilterState;
  onChange: (next: FilterState) => void;
  onClear: () => void;
  showClear: boolean;
  resultCount: number;
  loading: boolean;
}

const FilterBar = ({ value, onChange, onClear, showClear, resultCount, loading }: FilterBarProps) => {
  const error = rangeError(value);
  return (
    <Box
      component="section"
      aria-label="Filter events"
      sx={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 2,
        py: 2,
        borderBottom: `1px solid ${brand.line}`,
      }}
    >
      <ToggleButtonGroup
        exclusive
        size="small"
        value={value.category}
        onChange={(_, next: string | null) => onChange({ ...value, category: next ?? "" })}
        aria-label="Category"
        sx={{
          flexWrap: "wrap",
          "& .MuiToggleButton-root": {
            textTransform: "none",
            fontWeight: 600,
            px: 2,
            borderRadius: 0,
            borderColor: brand.line,
            color: brand.black,
          },
          "& .MuiToggleButton-root.Mui-selected, & .MuiToggleButton-root.Mui-selected:hover": {
            bgcolor: brand.black,
            color: brand.white,
          },
        }}
      >
        <ToggleButton value="">All</ToggleButton>
        {categories.map((c) => (
          <ToggleButton key={c.value} value={c.value}>
            {c.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "flex-start" }}>
        <DatePicker
          label="From"
          value={value.start}
          onChange={(start) => onChange({ ...value, start })}
          slotProps={{
            textField: { size: "small", sx: { width: 168 } },
            field: { clearable: true },
          }}
        />
        <DatePicker
          label="To"
          value={value.end}
          minDate={value.start?.isValid() ? value.start : undefined}
          onChange={(end) => onChange({ ...value, end })}
          slotProps={{
            textField: { size: "small", sx: { width: 168 }, error: Boolean(error), helperText: error ?? undefined },
            field: { clearable: true },
          }}
        />
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1, ml: { md: "auto" } }}>
        <Typography variant="body2" color="text.secondary" aria-live="polite" sx={{ whiteSpace: "nowrap" }}>
          {loading ? "Searching…" : `${resultCount} ${resultCount === 1 ? "event" : "events"}`}
        </Typography>
        {showClear && (
          <Button size="small" onClick={onClear}>
            Clear filters
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default FilterBar;
