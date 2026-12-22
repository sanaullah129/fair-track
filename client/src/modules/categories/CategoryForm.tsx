import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button } from "@mui/material";
import { useState } from "react";
import type { CategoryResponse } from "../../types/api";

interface CategoryFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; description?: string }) => void;
  isLoading?: boolean;
  editingCategory?: CategoryResponse | null;
}

const CategoryFormContent = ({
  open,
  onClose,
  onSubmit,
  isLoading = false,
  editingCategory,
}: CategoryFormProps) => {
  // Initial values come from props; the wrapper below remounts this component whenever the
  // dialog opens or the edited category changes, so no effect is needed to reset them.
  const [name, setName] = useState(editingCategory?.name ?? "");
  const [description, setDescription] = useState(editingCategory?.description ?? "");
  const [errors, setErrors] = useState<{ name?: string }>({});

  const handleSubmit = () => {
    // Validation
    if (!name.trim()) {
      setErrors({ name: "Category name is required" });
      return;
    }

    onSubmit({
      name: name.trim(),
      // Send an empty string (not undefined) so clearing the description is saved.
      description: description.trim(),
    });
  };

  const handleClose = () => {
    setName("");
    setDescription("");
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {editingCategory ? "Edit Category" : "Create New Category"}
      </DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Category Name"
          fullWidth
          variant="outlined"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setErrors({});
          }}
          error={!!errors.name}
          helperText={errors.name}
          disabled={isLoading}
          sx={{ mt: 2 }}
        />
        <TextField
          margin="dense"
          label="Description (Optional)"
          fullWidth
          variant="outlined"
          multiline
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={isLoading}
          sx={{ mt: 2 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={isLoading}>
          {isLoading ? "Saving..." : editingCategory ? "Update" : "Create"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const CategoryForm = (props: CategoryFormProps) => (
  <CategoryFormContent key={`${props.open}-${props.editingCategory?._id ?? "new"}`} {...props} />
);

export default CategoryForm;
