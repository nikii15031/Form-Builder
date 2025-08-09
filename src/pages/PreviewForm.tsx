import { Container } from "@mui/material";
import FormPreview from "../components/FormPreview";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";

export default function PreviewForm() {
  const currentForm = useSelector((s: RootState) => s.forms.currentForm);

  return (
    <Container sx={{ py: 2 }}>
      <h2>Preview: {currentForm.name || "(Unsaved form)"}</h2>
      <FormPreview fields={currentForm.fields} />
    </Container>
  );
}
