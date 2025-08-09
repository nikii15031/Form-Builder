import {
  Container,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Box,
} from "@mui/material";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../redux/store";
import { loadForm, deleteSavedForm } from "../redux/formSlice";
import { useNavigate } from "react-router-dom";
import DeleteIcon from "@mui/icons-material/Delete";

export default function MyForms() {
  const savedForms = useSelector((s: RootState) => s.forms.savedForms);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  function openForm(i: number) {
    const f = savedForms[i];
    dispatch(loadForm(f));
    navigate("/preview");
  }

  function remove(i: number) {
    if (!confirm("Delete this saved form?")) return;
    dispatch(deleteSavedForm(i));
  }

  return (
    <Container sx={{ py: 2 }}>
      <h2>Saved Forms</h2>
      <List>
        {savedForms.map((f, i) => (
          <ListItem
            key={f.createdAt + i}
            secondaryAction={
              <IconButton onClick={() => remove(i)}>
                <DeleteIcon />
              </IconButton>
            }
            onClick={() => openForm(i)}
            component="button"
          >
            <ListItemText
              primary={f.name}
              secondary={new Date(f.createdAt).toLocaleString()}
            />
          </ListItem>
        ))}
      </List>
      {!savedForms.length && <Box sx={{ mt: 2 }}>No saved forms</Box>}
    </Container>
  );
}
