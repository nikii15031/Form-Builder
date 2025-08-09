import { useState } from "react";
import {
  Box,
  Container,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import FieldEditor from "../components/FieldEditor";
import FieldList from "../components/FieldList";
import {
  addField,
  updateField,
  deleteField,
  reorderFields,
  saveCurrentForm,
  setFormName,
} from "../redux/formSlice";
import type { FieldConfig } from "../types/formTypes";
import { v4 as uuidv4 } from "uuid";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../redux/store";
import { useNavigate } from "react-router-dom";

export default function CreateForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const currentForm = useSelector((s: RootState) => s.forms.currentForm);

  // helper to create a fresh blank field
  const blankField = (): FieldConfig => ({
    id: uuidv4(),
    type: "text",
    label: "",
    defaultValue: "",
    validation: { required: false },
    derived: null,
  });

  // start with editor visible and blank
  const [editing, setEditing] = useState<FieldConfig>(blankField());
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [nameInput, setNameInput] = useState(currentForm.name || "");

  function handleAddNewField() {
    // keep functionality - this will reset editor to a blank field (and keep it visible)
    setEditing(blankField());
  }

  // Add or update based on id presence in schema; then CLEAR the editor to a blank field
  function onSaveField(f: FieldConfig) {
    const exists = currentForm.fields.find((x) => x.id === f.id);
    if (exists) {
      dispatch(updateField(f));
    } else {
      dispatch(addField(f));
    }
    // <-- important: reset editor to blank (clears the form) but stays visible
    setEditing(blankField());
  }

  function onDelete(id: string) {
    dispatch(deleteField(id));
  }

  function onMove(from: number, to: number) {
    dispatch(reorderFields({ from, to }));
  }

  function openSaveDialog() {
    setNameInput(currentForm.name || "");
    setShowSaveDialog(true);
  }

  function confirmSave() {
    if (!nameInput.trim()) {
      alert("Please provide a form name");
      return;
    }
    dispatch(setFormName(nameInput.trim()));
    dispatch(saveCurrentForm());
    setShowSaveDialog(false);
    alert("Form saved to localStorage");
    navigate("/myforms");
  }

  return (
    <Container sx={{ py: 2 }}>
      <Box sx={{ display: "flex", gap: 2 }}>
        <Box sx={{ width: "45%" }}>
          <Button sx={{ mb: 1 }} variant="outlined" onClick={() => navigate("/preview")}>
            Open Preview
          </Button>
          <Button sx={{ mb: 1, ml: 1 }} variant="outlined" onClick={handleAddNewField}>
            Reset Editor (New Field)
          </Button>

          <FieldList
            fields={currentForm.fields}
            onEdit={(f) => setEditing(f)}
            onDelete={onDelete}
            onMove={onMove}
          />
        </Box>

        <Box sx={{ width: "55%", borderLeft: "1px solid #eee", pl: 2 }}>
          {/* Editor is always rendered (visible). It will be cleared after each save. */}
          <FieldEditor
            field={editing}
            allFields={currentForm.fields}
            onSave={onSaveField}
            onCancel={() => setEditing(blankField())}
          />

          <Box sx={{ mt: 2 }}>
            <Button variant="contained" color="success" onClick={openSaveDialog}>
              Save Form
            </Button>
          </Box>
        </Box>
      </Box>

      <Dialog open={showSaveDialog} onClose={() => setShowSaveDialog(false)}>
        <DialogTitle>Save Form</DialogTitle>
        <DialogContent>
          <TextField
            label="Form name"
            fullWidth
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSaveDialog(false)}>Cancel</Button>
          <Button onClick={confirmSave} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
