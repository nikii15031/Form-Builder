import { useEffect, useState } from "react";
import {
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  Button,
  Box,
  Chip,
  Typography,
} from "@mui/material";
import type { FieldConfig, FieldType } from "../types/formTypes";
import { v4 as uuidv4 } from "uuid";

type Props = {
  field?: FieldConfig | null;
  allFields: FieldConfig[];
  onSave: (f: FieldConfig) => void;
  onCancel?: () => void;
};

const fieldTypes: FieldType[] = [
  "text",
  "number",
  "textarea",
  "select",
  "radio",
  "checkbox",
  "date",
];

export default function FieldEditor({
  field,
  allFields,
  onSave,
  onCancel,
}: Props) {
  // keep local state that will be synchronized whenever `field` prop changes
  const [id, setId] = useState<string>(field?.id ?? uuidv4());
  const [label, setLabel] = useState<string>(field?.label ?? "");
  const [type, setType] = useState<FieldType>(field?.type ?? "text");
  const [defaultValue, setDefaultValue] = useState<string>(
    field?.defaultValue ?? ""
  );
  const [options, setOptions] = useState<string>(
    (field?.options || []).join(", ")
  );
  const [required, setRequired] = useState<boolean>(
    field?.validation?.required ?? false
  );
  const [minLength, setMinLength] = useState<number | "">(
    field?.validation?.minLength ?? ""
  );
  const [maxLength, setMaxLength] = useState<number | "">(
    field?.validation?.maxLength ?? ""
  );
  const [email, setEmail] = useState<boolean>(
    field?.validation?.email ?? false
  );
  const [passwordRule, setPasswordRule] = useState<boolean>(
    field?.validation?.passwordRule ?? false
  );

  const [isDerived, setIsDerived] = useState<boolean>(!!field?.derived);
  const [parents, setParents] = useState<string[]>(
    field?.derived?.parents ?? []
  );
  const [formula, setFormula] = useState<string>(field?.derived?.formula ?? "");

  // Sync local state to incoming `field` prop whenever it changes.
  // This ensures the editor shows the passed field values, and that when parent resets editing
  // to a new blank field we clear the inputs in the editor.
  useEffect(() => {
    setId(field?.id ?? uuidv4());
    setLabel(field?.label ?? "");
    setType(field?.type ?? "text");
    setDefaultValue(field?.defaultValue ?? "");
    setOptions((field?.options || []).join(", "));
    setRequired(field?.validation?.required ?? false);
    setMinLength(field?.validation?.minLength ?? "");
    setMaxLength(field?.validation?.maxLength ?? "");
    setEmail(field?.validation?.email ?? false);
    setPasswordRule(field?.validation?.passwordRule ?? false);
    setIsDerived(!!field?.derived);
    setParents(field?.derived?.parents ?? []);
    setFormula(field?.derived?.formula ?? "");
  }, [
    field?.defaultValue,
    field?.derived,
    field?.id,
    field?.label,
    field?.options,
    field?.type,
    field?.validation?.email,
    field?.validation?.maxLength,
    field?.validation?.minLength,
    field?.validation?.passwordRule,
    field?.validation?.required,
  ]); // use field.id so it runs when parent provides a new field

  function save() {
    const cfg: FieldConfig = {
      id,
      type,
      label,
      defaultValue,
      options:
        type === "select" || type === "radio" || type === "checkbox"
          ? options
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : undefined,
      validation: {
        required,
        minLength: minLength === "" ? null : Number(minLength),
        maxLength: maxLength === "" ? null : Number(maxLength),
        email,
        passwordRule,
      },
      derived: isDerived ? { parents, formula } : null,
    };
    onSave(cfg);
  }

  const [testOutput, setTestOutput] = useState<string | null>(null);
  const [testError, setTestError] = useState<string | null>(null);

  function testFormula() {
    try {
      setTestError(null);

      // Create dummy values for all selected parents
      const dummyValues: Record<string, unknown> = {};
      parents.forEach((pid) => {
        const parentField = allFields.find((fld) => fld.id === pid);
        if (parentField?.type === "date") {
          dummyValues[pid] = "2000-01-01"; // realistic test date
        } else if (parentField?.type === "number") {
          dummyValues[pid] = 42;
        } else {
          dummyValues[pid] = "sample";
        }
      });

      const func = new Function("values", `return ${formula}`);
      const result = func(dummyValues);

      setTestOutput(JSON.stringify(result));
    } catch (err) {
      setTestOutput(null);
      setTestError((err as Error).message);
    }
  }

  function regenerateFormula(parentIds: string[]) {
    if (parentIds.length === 0) {
      setFormula("");
      return;
    }

    // Special case: If single parent and label is DOB, auto-age formula
    if (parentIds.length === 1) {
      const fieldObj = allFields.find((fld) => fld.id === parentIds[0]);
      const labelLower = (fieldObj?.label || "").toLowerCase();

      if (labelLower.includes("dob") || labelLower.includes("date of birth")) {
        setFormula(`(() => {
  const dob = values['${fieldObj?.id}']; // ${fieldObj?.label || fieldObj?.id}
  if (!dob) return '';
  return new Date().getFullYear() - new Date(dob).getFullYear();
})()`);
        return;
      }
    }

    // Multi-parent scaffold
    let vars = "";
    parentIds.forEach((pid, idx) => {
      const label = allFields.find((fld) => fld.id === pid)?.label || pid;
      vars += `  const p${idx + 1} = values['${pid}']; // ${label}\n`;
    });

    setFormula(
      `(() => {\n${vars}  // TODO: implement calculation\n  return '';\n})()`
    );
  }

  return (
    <Box sx={{ display: "grid", gap: 1 }}>
      <Typography variant="subtitle1">
        {label ? "Edit Field" : "New Field"}
      </Typography>

      <TextField
        label="Label"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
      />

      <FormControl>
        <InputLabel>Type</InputLabel>
        <Select
          value={type}
          label="Type"
          onChange={(e) => setType(e.target.value as FieldType)}
        >
          {fieldTypes.map((t) => (
            <MenuItem key={t} value={t}>
              {t}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {(type === "select" || type === "radio" || type === "checkbox") && (
        <TextField
          label="Options (comma separated)"
          value={options}
          onChange={(e) => setOptions(e.target.value)}
        />
      )}

      <TextField
        label="Default value"
        value={defaultValue ?? ""}
        onChange={(e) => setDefaultValue(e.target.value)}
      />

      <FormControlLabel
        control={
          <Switch
            checked={required}
            onChange={(e) => setRequired(e.target.checked)}
          />
        }
        label="Required"
      />

      <Box sx={{ display: "flex", gap: 1 }}>
        <TextField
          label="Min length"
          type="number"
          value={minLength as unknown}
          onChange={(e) =>
            setMinLength(e.target.value ? Number(e.target.value) : "")
          }
        />
        <TextField
          label="Max length"
          type="number"
          value={maxLength as unknown}
          onChange={(e) =>
            setMaxLength(e.target.value ? Number(e.target.value) : "")
          }
        />
      </Box>

      <FormControlLabel
        control={
          <Switch
            checked={email}
            onChange={(e) => setEmail(e.target.checked)}
          />
        }
        label="Email format"
      />
      <FormControlLabel
        control={
          <Switch
            checked={passwordRule}
            onChange={(e) => setPasswordRule(e.target.checked)}
          />
        }
        label="Password rule"
      />

      <Box sx={{ borderTop: "1px dashed #ccc", pt: 1 }}>
        <FormControlLabel
          control={
            <Switch
              checked={isDerived}
              onChange={(e) => setIsDerived(e.target.checked)}
            />
          }
          label="Derived field"
        />
        {isDerived && (
          <>
            <Typography variant="caption">Choose parent fields</Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 1 }}>
              {allFields.map((f) => (
                <Chip
                  key={f.id}
                  clickable
                  color={parents.includes(f.id) ? "primary" : "default"}
                  label={f.label || f.id}
                  onClick={() => {
                    if (parents.includes(f.id)) {
                      // Remove parent
                      const updatedParents = parents.filter((p) => p !== f.id);
                      setParents(updatedParents);
                      regenerateFormula(updatedParents);
                    } else {
                      const updatedParents = [...parents, f.id];
                      setParents(updatedParents);
                      regenerateFormula(updatedParents);
                    }
                  }}
                />
              ))}
            </Box>
            <TextField
              label="Formula (JS, use `values` object)"
              value={formula}
              onChange={(e) => setFormula(e.target.value)}
              helperText={`Example: "(() => { const d = values['dob']; if(!d) return ''; return new Date().getFullYear() - new Date(d).getFullYear(); })()"`}
              multiline
            />
            <Button
              variant="outlined"
              size="small"
              sx={{ mt: 1 }}
              onClick={testFormula}
              disabled={!formula.trim()}
            >
              Test Formula
            </Button>

            {testOutput && (
              <Typography variant="body2" sx={{ mt: 1, color: "green" }}>
                Output: {testOutput}
              </Typography>
            )}
            {testError && (
              <Typography variant="body2" sx={{ mt: 1, color: "red" }}>
                Error: {testError}
              </Typography>
            )}
          </>
        )}
      </Box>

      <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
        <Button variant="contained" onClick={save}>
          Save Field
        </Button>
        {onCancel && <Button onClick={onCancel}>Cancel</Button>}
      </Box>
    </Box>
  );
}
