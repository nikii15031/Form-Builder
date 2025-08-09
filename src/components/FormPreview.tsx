import React, { useEffect, useMemo, useState } from "react";
import type { FieldConfig } from "../types/formTypes";
import {
  Box,
  TextField,
  MenuItem,
  FormControlLabel,
  Checkbox,
  RadioGroup,
  Radio,
  Button,
  Typography,
} from "@mui/material";
import { validateSingle } from "../utils/validation";

type Props = {
  fields: FieldConfig[];
  readOnly?: boolean; // if previewing a saved form or playing with validation
};

export default function FormPreview({ fields, readOnly = false }: Props) {
  const initialValues = useMemo(() => {
    const obj: Record<string, unknown> = {};
    fields.forEach(f => {
      obj[f.id] = f.defaultValue ?? (f.type === "checkbox" ? [] : "");
    });
    return obj;
  }, [fields]);

  const [values, setValues] = useState<Record<string, unknown>>(initialValues);
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  useEffect(() => {
    // recompute derived fields whenever values change
    const newVals = { ...values };
    fields.forEach((f) => {
      if (f.derived) {
        try {
          // Unsafe evaluation: we create a Function that returns the formula result.
          // Formula should be a JS expression that uses `values`.
          // Example formula: "(() => { const dob = values['dob']; if(!dob) return ''; return new Date().getFullYear() - new Date(dob).getFullYear(); })()"
          // WARNING: In production, sanitize and avoid arbitrary code execution.
          // Here it's acceptable for assignment / local usage.
          
          const func = new Function("values", `return ${f.derived.formula}`);
          const result = func(values);
          newVals[f.id] = result;
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (err) {
          newVals[f.id] = `ERR`;
        }
      }
    });
    setValues(newVals);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields, JSON.stringify(values)]); // when values change re-run

  useEffect(() => {
    // reset values if fields change
    setValues(initialValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields.length]);

  function handleChange(id: string, v: unknown) {
    setValues(prev => ({ ...prev, [id]: v }));
    // run validation for this field
    const f = fields.find(x => x.id === id);
    const err = validateSingle(v, f?.validation);
    setErrors(prev => ({ ...prev, [id]: err }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // validate all
    const newErrors: Record<string, string | null> = {};
    fields.forEach(f => {
      newErrors[f.id] = validateSingle(values[f.id], f.validation);
    });
    setErrors(newErrors);
    const hasErrors = Object.values(newErrors).some(Boolean);
    if (!hasErrors) {
      alert("Form is valid — you can use values in console.");
      console.log("Submitted values:", values);
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: "grid", gap: 2 }}>
      {fields.map(f => {
        const val = values[f.id] ?? "";
        if (f.type === "text" || f.type === "number" || f.type === "date") {
          return (
            <TextField
              key={f.id}
              label={f.label}
              type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
              value={val}
              onChange={(e) => handleChange(f.id, e.target.value)}
              InputLabelProps={f.type === "date" ? { shrink: true } : undefined}
              error={!!errors[f.id]}
              helperText={errors[f.id] || (f.derived ? "Derived" : "")}
              disabled={!!f.derived || readOnly}
            />
          );
        }
        if (f.type === "textarea") {
          return (
            <TextField
              key={f.id}
              label={f.label}
              multiline
              minRows={3}
              value={val}
              onChange={(e) => handleChange(f.id, e.target.value)}
              error={!!errors[f.id]}
              helperText={errors[f.id] || ""}
              disabled={!!f.derived || readOnly}
            />
          );
        }
        if (f.type === "select") {
          return (
            <TextField
              key={f.id}
              select
              label={f.label}
              value={val}
              onChange={(e) => handleChange(f.id, e.target.value)}
              error={!!errors[f.id]}
              helperText={errors[f.id] || ""}
            >
              {(f.options || []).map(opt => <MenuItem key={opt} value={opt}>{opt}</MenuItem>)}
            </TextField>
          );
        }
        if (f.type === "radio") {
          return (
            <Box key={f.id}>
              <Typography variant="subtitle2">{f.label}</Typography>
              <RadioGroup value={val} onChange={(e) => handleChange(f.id, e.target.value)}>
                {(f.options || []).map(opt => (
                  <FormControlLabel key={opt} value={opt} control={<Radio />} label={opt} />
                ))}
              </RadioGroup>
            </Box>
          );
        }
        if (f.type === "checkbox") {
          // treat as multi-select
          const selected: string[] = Array.isArray(val) ? val : [];
          const toggle = (opt: string) => {
            const next = selected.includes(opt) ? selected.filter(s => s !== opt) : [...selected, opt];
            handleChange(f.id, next);
          };
          return (
            <Box key={f.id}>
              <Typography variant="subtitle2">{f.label}</Typography>
              {(f.options || []).map(opt => (
                <FormControlLabel
                  key={opt}
                  control={<Checkbox checked={selected.includes(opt)} onChange={() => toggle(opt)} />}
                  label={opt}
                />
              ))}
            </Box>
          );
        }
        return null;
      })}

      <Box sx={{ display: "flex", gap: 1 }}>
        <Button variant="contained" type="submit">Submit</Button>
        <Button variant="outlined" onClick={() => { setValues(initialValues); setErrors({}); }}>Reset</Button>
      </Box>
    </Box>
  );
}
