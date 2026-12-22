import {
  Box,
  Typography,
  Tabs,
  Tab,
  Snackbar,
  Alert,
  Button,
  Stack,
  TextField,
  InputAdornment,
  IconButton,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ClearIcon from "@mui/icons-material/Clear";
import SearchIcon from "@mui/icons-material/Search";
import { useEffect, useState } from "react";
import { useProfilesByUser } from "../../hooks/useProfiles";
import Shimmer from "../../components/Shimmer";
import TransactionList from "./TransactionList";
import TransactionForm from "./TransactionForm";
import { useNavigate } from "react-router";

const Transactions = () => {
  const { data: profiles, error, isLoading } = useProfilesByUser(true);
  const [tabValue, setTabValue] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });
  const navigate = useNavigate();

  // Query the server only once typing pauses, not on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  if (isLoading) {
    return <Shimmer lines={5} shape="text" />;
  }

  if (error) {
    return (
      <Box sx={{ maxWidth: { xs: "95%", sm: 800 }, mx: "auto", mt: { xs: 2, sm: 4 }, px: { xs: 1, sm: 0 } }}>
        <Alert severity="error">Failed to load profiles</Alert>
      </Box>
    );
  }

  if (!profiles || profiles.length === 0) {
    return (
      <Box sx={{ maxWidth: { xs: "95%", sm: 800 }, mx: "auto", mt: { xs: 2, sm: 4 }, mb: { xs: 12, sm: 4 }, px: { xs: 1, sm: 0 } }}>
        <Typography variant="h5" component="h1" gutterBottom sx={{ fontSize: { xs: '1.5rem', sm: '1.75rem' } }}>
          Transactions
        </Typography>
        <Typography variant="body2" color="text.secondary">
          No profiles found.
        </Typography>
      </Box>
    );
  }

  const handleChange = (event: React.SyntheticEvent, newTabValue: number) => {
    event.preventDefault();
    setTabValue(newTabValue);
  };

  const handleOpenForm = () => {
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    setFormOpen(false);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleTransactionSuccess = () => {
    setSnackbar({
      open: true,
      message: "Transaction created successfully!",
      severity: "success",
    });
  };

  const handleOverallSummaryClick = () => {
    if (currentProfile) {
      navigate(`/overall-summary/${currentProfile._id}`);
    }
  };

  // Keep the selected tab valid when the profile list shrinks (e.g. a profile is deactivated).
  const activeTab = tabValue < profiles.length ? tabValue : 0;
  const currentProfile = profiles[activeTab];

  return (
    <Box sx={{ maxWidth: { xs: "95%", sm: 800 }, mx: "auto", mt: { xs: 2, sm: 4 }, mb: { xs: 12, sm: 4 }, px: { xs: 1, sm: 0 } }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        sx={{ mb: { xs: 2, sm: 2 }, gap: { xs: 2, sm: 0 } }}
      >
        <Typography variant="h5" component="h1" sx={{ fontSize: { xs: '1.5rem', sm: '1.75rem' } }}>
          Transactions
        </Typography>
        <Box sx={{ display: "flex", gap: 1, flexDirection: { xs: 'column', sm: 'row' }, width: { xs: '100%', sm: 'auto' } }}>
          <Button
            variant="outlined"
            onClick={handleOverallSummaryClick}
            disabled={!currentProfile}
            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
          >
            Check Overall Summary
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenForm}
            disabled={!currentProfile}
            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
          >
            Add Transaction
          </Button>
        </Box>
      </Stack>

      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={activeTab}
          onChange={handleChange}
          aria-label="profile tabs"
        >
          {profiles.map((profile) => (
            <Tab key={profile._id} label={profile.name} />
          ))}
        </Tabs>
      </Box>

      <TextField
        fullWidth
        size="small"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search category or note"
        aria-label="Search transactions by category or note"
        slotProps={{
          input: {
            startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />,
            endAdornment: search ? (
              <InputAdornment position="end">
                <IconButton
                  aria-label="Clear transaction search"
                  onClick={() => setSearch("")}
                  edge="end"
                  size="small"
                >
                  <ClearIcon />
                </IconButton>
              </InputAdornment>
            ) : undefined,
          },
        }}
        sx={{ mt: 2 }}
      />

      {currentProfile && (
        <TransactionList
          key={`${currentProfile._id}-${debouncedSearch}`}
          profileId={currentProfile._id}
          search={debouncedSearch}
        />
      )}

      {currentProfile && (
        <TransactionForm
          open={formOpen}
          onClose={handleCloseForm}
          profileId={currentProfile._id}
          onSuccess={handleTransactionSuccess}
        />
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        message={snackbar.message}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Transactions;
