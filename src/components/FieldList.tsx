// import React from "react";
import type { FieldConfig } from "../types/formTypes";
import { List, ListItem, ListItemText, IconButton, Box, Chip } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";

type Props = {
  fields: FieldConfig[];
  onEdit: (f: FieldConfig) => void;
  onDelete: (id: string) => void;
  onMove: (from: number, to: number) => void;
};

export default function FieldList({ fields, onEdit, onDelete, onMove }: Props) {
  return (
    <List>
      {fields.map((f, i) => (
        <ListItem key={f.id}
          secondaryAction={
            <Box>
              <IconButton onClick={() => onMove(i, Math.max(0, i - 1))}><ArrowUpwardIcon /></IconButton>
              <IconButton onClick={() => onMove(i, Math.min(fields.length - 1, i + 1))}><ArrowDownwardIcon /></IconButton>
              <IconButton onClick={() => onEdit(f)}><EditIcon /></IconButton>
              <IconButton onClick={() => onDelete(f.id)}><DeleteIcon /></IconButton>
            </Box>
          }
        >
          <ListItemText
            primary={f.label || "(no label)"}
            secondary={
              <>
                <span>{f.type}</span>
                {f.derived?.parents?.length ? <Chip size="small" label="Derived" sx={{ ml: 1 }} /> : null}
              </>
            }
          />
        </ListItem>
      ))}
    </List>
  );
}
