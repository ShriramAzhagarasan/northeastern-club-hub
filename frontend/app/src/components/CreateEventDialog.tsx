import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import dayjs, { type Dayjs } from "dayjs";
import { createEvent, describeError, type ClubEvent } from "../api";
import { categories } from "../lib/campus";

interface CreateEventDialogProps {
  open: boolean;
  onClose: () => void;
  onPublished: (event: ClubEvent) => void;
}

interface Draft {
  name: string;
  description: string;
  category: string;
  location: string;
  date: Dayjs | null;
}

const blank: Draft = { name: "", description: "", category: "", location: "", date: null };

const validate = (d: Draft) => {
  const errors: Partial<Record<keyof Draft, string>> = {};
  if (!d.name.trim()) errors.name = "Give the event a name.";
  if (!d.description.trim()) errors.description = "Tell students what the event is about.";
  if (!d.category) errors.category = "Pick a category so students can find it.";
  if (!d.location.trim()) errors.location = "Add a room or building.";
  if (!d.date || !d.date.isValid()) errors.date = "Choose a date and start time.";
  else if (d.date.isBefore(dayjs())) errors.date = "The start time has already passed.";
  return errors;
};

const CreateEventDialog = ({ open, onClose, onPublished }: CreateEventDialogProps) => {
  const [draft, setDraft] = useState<Draft>(blank);
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const errors = touched ? validate(draft) : {};
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const close = () => {
    if (saving) return;
    setDraft(blank);
    setTouched(false);
    setServerError(null);
    onClose();
  };

  const publish = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (Object.keys(validate(draft)).length) return;
    setSaving(true);
    setServerError(null);
    try {
      const created = await createEvent({
        name: draft.name.trim(),
        description: draft.description.trim(),
        category: draft.category,
        location: draft.location.trim(),
        date: draft.date!.toISOString(),
      });
      onPublished(created);
      setSaving(false);
      setDraft(blank);
      setTouched(false);
      onClose();
    } catch (err) {
      setServerError(describeError(err));
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="sm" aria-labelledby="create-event-title">
      <Box component="form" onSubmit={publish} noValidate>
        <DialogTitle id="create-event-title" sx={{ pb: 0.5 }}>
          <Typography variant="h3" component="span">
            Create an event
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2.5, pt: "12px !important" }}>
          <Typography variant="body2" color="text.secondary">
            Every student on Club Hub gets a notification when you publish.
          </Typography>
          {serverError && <Alert severity="error">{serverError}</Alert>}
          <TextField
            label="Event name"
            value={draft.name}
            onChange={(e) => set("name", e.target.value)}
            error={Boolean(errors.name)}
            helperText={errors.name}
            required
            autoFocus
          />
          <TextField
            label="Description"
            value={draft.description}
            onChange={(e) => set("description", e.target.value)}
            error={Boolean(errors.description)}
            helperText={errors.description ?? "What will happen, who it's for, anything to bring."}
            required
            multiline
            minRows={3}
          />
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2.5 }}>
            <TextField
              select
              label="Category"
              value={draft.category}
              onChange={(e) => set("category", e.target.value)}
              error={Boolean(errors.category)}
              helperText={errors.category}
              required
            >
              {categories.map((c) => (
                <MenuItem key={c.value} value={c.value}>
                  {c.label}
                </MenuItem>
              ))}
            </TextField>
            <DateTimePicker
              label="Starts"
              value={draft.date}
              onChange={(v) => set("date", v)}
              disablePast
              slotProps={{
                textField: { required: true, error: Boolean(errors.date), helperText: errors.date },
              }}
            />
          </Box>
          <TextField
            label="Location"
            placeholder="e.g. Curry Student Center 333"
            value={draft.location}
            onChange={(e) => set("location", e.target.value)}
            error={Boolean(errors.location)}
            helperText={errors.location}
            required
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={close} color="secondary" disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? "Publishing…" : "Publish event"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default CreateEventDialog;
