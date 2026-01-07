import { Box, Typography, Paper } from '@mui/material';

const Dashboard = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Dashboard
      </Typography>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="body1">
          Welcome to the Certificate Verification System Dashboard.
        </Typography>
      </Paper>
    </Box>
  );
};

export default Dashboard;

