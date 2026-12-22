import { useState } from "react";
import { getErrorMessage } from "../../api/client";
import { Box, Typography, Button, Alert, Snackbar } from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import ConfirmDialog from "../../components/ConfirmDialog";
import {
  useProfilesByUser,
  useCreateProfile,
  useUpdateProfile,
  useDeleteProfile,
} from "../../hooks/useProfiles";
import type { ProfileModel } from "../../types/api";
import useAuthStore from "../../stores/useAuthStore";
import ProfileList from "./ProfileList";
import ProfileForm from "./ProfileForm";
import Shimmer from "../../components/Shimmer";

const Profiles = () => {
  const { user } = useAuthStore();
  const [openForm, setOpenForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState<ProfileModel | null>(
    null,
  );
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [togglingActiveIds, setTogglingActiveIds] = useState<Set<string>>(
    new Set(),
  );

  // Queries and Mutations
  const { data: profiles, isLoading, error } = useProfilesByUser();
  const createProfileMutation = useCreateProfile();
  const updateProfileMutation = useUpdateProfile();
  const deleteProfileMutation = useDeleteProfile();

  if (isLoading) {
    return <Shimmer lines={5} shape="text" />;
  }
  const handleOpenForm = () => {
    setEditingProfile(null);
    setOpenForm(true);
  };

  const handleEditProfile = (profile: ProfileModel) => {
    setEditingProfile(profile);
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    setOpenForm(false);
    setEditingProfile(null);
  };

  const handleSubmitForm = async (data: { name: string }) => {
    try {
      if (editingProfile) {
        await updateProfileMutation.mutateAsync({
          id: editingProfile._id,
          data,
        });
        setSnackbar({
          open: true,
          message: "Profile updated successfully!",
          severity: "success",
        });
      } else {
        await createProfileMutation.mutateAsync({
          ...data,
          userId: user!.id,
        });
        setSnackbar({
          open: true,
          message: "Profile created successfully!",
          severity: "success",
        });
      }
      handleCloseForm();
    } catch (err) {
      setSnackbar({
        open: true,
        message: getErrorMessage(err, "An error occurred"),
        severity: "error",
      });
    }
  };

  const handleDeleteProfile = (id: string) => {
    setConfirmDeleteId(id);
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    setTogglingActiveIds((prev) => new Set([...prev, id]));
    try {
      await updateProfileMutation.mutateAsync({
        id,
        data: { isActive },
      });
      setSnackbar({
        open: true,
        message: isActive
          ? "Profile activated successfully!"
          : "Profile deactivated successfully!",
        severity: "success",
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: getErrorMessage(err, "Failed to update profile status"),
        severity: "error",
      });
    } finally {
      setTogglingActiveIds((prev) => {
        const updated = new Set(prev);
        updated.delete(id);
        return updated;
      });
    }
  };

  const confirmDeleteProfile = async () => {
    if (!confirmDeleteId) return;
    try {
      await deleteProfileMutation.mutateAsync(confirmDeleteId);
      setSnackbar({
        open: true,
        message: "Profile deleted successfully!",
        severity: "success",
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: getErrorMessage(err, "Failed to delete profile"),
        severity: "error",
      });
    }
    setConfirmDeleteId(null);
  };

  const cancelDeleteProfile = () => {
    setConfirmDeleteId(null);
  };

  return (
    <Box sx={{ maxWidth: { xs: "95%", sm: 800 }, mx: "auto", mt: { xs: 2, sm: 4 }, mb: { xs: 12, sm: 4 }, px: { xs: 1, sm: 0 } }}>
      <Box
        sx={{
          mb: { xs: 2, sm: 3 },
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          gap: { xs: 2, sm: 0 }
        }}
      >
        <Typography variant="h5" component="h1" sx={{ fontSize: { xs: '1.5rem', sm: '1.75rem' } }}>
          Profiles
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenForm}
        >
          New Profile
        </Button>
      </Box>

      <ProfileList
        profiles={profiles}
        isLoading={isLoading}
        error={error}
        onEdit={handleEditProfile}
        onDelete={handleDeleteProfile}
        onToggleActive={handleToggleActive}
        isTogglingActive={togglingActiveIds}
      />

      <ProfileForm
        open={openForm}
        onClose={handleCloseForm}
        onSubmit={handleSubmitForm}
        editingProfile={editingProfile}
        isLoading={
          createProfileMutation.isPending || updateProfileMutation.isPending
        }
      />

      {confirmDeleteId && (
        <ConfirmDialog
          open={!!confirmDeleteId}
          title="Delete Profile"
          content="Are you sure you want to delete this profile? All transactions will be moved to your default profile."
          onConfirm={confirmDeleteProfile}
          onCancel={cancelDeleteProfile}
        />
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Profiles;
