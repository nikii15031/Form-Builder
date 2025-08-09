import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";

export default function Navbar() {
  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Form Builder
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button color="inherit" component={RouterLink} to="/create">Create</Button>
          <Button color="inherit" component={RouterLink} to="/preview">Preview</Button>
          <Button color="inherit" component={RouterLink} to="/myforms">My Forms</Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
