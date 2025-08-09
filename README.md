# Form Builder App

A dynamic form builder built with **React + TypeScript + Vite** that allows users to:

- Create forms with various field types.
- Configure validation rules.
- Create derived fields whose values are computed from other fields using JavaScript formulas.
- Preview and interact with saved forms.
- Persist forms locally using browser `localStorage`.

---

## Features

### 1. Field Types
Supports the following input types:
- `text`
- `number`
- `textarea`
- `select`
- `radio`
- `checkbox`
- `date`

### 2. Validation
Each field can be configured with:
- **Required** toggle
- Min/Max length
- Email format validation
- Password strength rule

### 3. Derived Fields
- A derived field’s value is computed from other fields in the same form.
- Uses a **JavaScript formula** that has access to a `values` object.
- Auto-generates formula scaffolds when you select parent fields.
- Special handling for **Date of Birth → Age**.
- Includes a **Test Formula** button to preview computed results instantly.

Example formula for "Age from DOB":
```js
(() => {
  const dob = values['<DOB_FIELD_ID>']; // Date of Birth
  if (!dob) return '';
  return new Date().getFullYear() - new Date(dob).getFullYear();
})()
```

Example formula for "Full Name from First + Last Name":

```js
(() => {
  const p1 = values['<FIRST_NAME_FIELD_ID>']; // First Name
  const p2 = values['<LAST_NAME_FIELD_ID>']; // Last Name
  return (p1 || '') + ' ' + (p2 || '');
})()
```

### 4. Form Management
- Create Form page for building forms.
- Preview Form page to interact with forms and see derived fields update live.
- My Forms page to view and reload saved forms from localStorage.

## Project Structure
```
src/
├── components/
│   ├── FieldEditor.tsx      # Editor UI for creating/editing a single field
│   ├── FieldList.tsx        # Displays the list of fields in the form
│   ├── FormPreview.tsx      # Renders a form given its configuration
│   ├── Navbar.tsx           # Top navigation bar
│
├── pages/
│   ├── CreateForm.tsx       # Main form builder page
│   ├── PreviewForm.tsx      # Form preview page
│   ├── MyForms.tsx          # Saved forms listing page
│
├── types/
│   ├── formTypes.ts         # FieldConfig, FieldType, and other type definitions
│
├── utils/
│   ├── validation.ts        # Field validation rules
│
├── main.tsx                 # App entry point
├── App.tsx                  # Routes & layout
