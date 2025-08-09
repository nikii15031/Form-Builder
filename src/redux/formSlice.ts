import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { FormSchema, FieldConfig } from "../types/formTypes";

interface FormState {
  currentForm: FormSchema;
  savedForms: FormSchema[];
}

const saved = typeof localStorage !== "undefined" ? JSON.parse(localStorage.getItem("forms") || "[]") : [];

const initialState: FormState = {
  currentForm: { name: "", createdAt: "", fields: [] },
  savedForms: saved,
};

const formSlice = createSlice({
  name: "forms",
  initialState,
  reducers: {
    setFormName(state, action: PayloadAction<string>) {
      state.currentForm.name = action.payload;
    },
    addField(state, action: PayloadAction<FieldConfig>) {
      state.currentForm.fields.push(action.payload);
    },
    updateField(state, action: PayloadAction<FieldConfig>) {
      const idx = state.currentForm.fields.findIndex((f) => f.id === action.payload.id);
      if (idx !== -1) state.currentForm.fields[idx] = action.payload;
    },
    deleteField(state, action: PayloadAction<string>) {
      state.currentForm.fields = state.currentForm.fields.filter((f) => f.id !== action.payload);
    },
    reorderFields(state, action: PayloadAction<{ from: number; to: number }>) {
      const { from, to } = action.payload;
      const arr = state.currentForm.fields;
      const [item] = arr.splice(from, 1);
      arr.splice(to, 0, item);
    },
    saveCurrentForm(state) {
      const formToSave: FormSchema = {
        ...state.currentForm,
        createdAt: new Date().toISOString(),
      };
      state.savedForms.push(formToSave);
      localStorage.setItem("forms", JSON.stringify(state.savedForms));
      state.currentForm = { name: "", createdAt: "", fields: [] };
    },
    loadForm(state, action: PayloadAction<FormSchema>) {
      state.currentForm = action.payload;
    },
    deleteSavedForm(state, action: PayloadAction<number>) {
      state.savedForms.splice(action.payload, 1);
      localStorage.setItem("forms", JSON.stringify(state.savedForms));
    },
    setSavedForms(state, action: PayloadAction<FormSchema[]>) {
      state.savedForms = action.payload;
      localStorage.setItem("forms", JSON.stringify(state.savedForms));
    },
  },
});

export const {
  setFormName,
  addField,
  updateField,
  deleteField,
  reorderFields,
  saveCurrentForm,
  loadForm,
  deleteSavedForm,
  setSavedForms,
} = formSlice.actions;

export default formSlice.reducer;
