import { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import {
  Upload as UploadIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useGetDashboardStatsQuery } from '../../features/api/dashboardApi';
import { useGetAllCertificatesQuery, useUploadCertificatesMutation } from '../../features/api/certificateApi';

const AdminDashboard = () => {
  const { data: statsData, isLoading: statsLoading } = useGetDashboardStatsQuery();
  const { data: certificatesData, isLoading: certsLoading, refetch } = useGetAllCertificatesQuery();
  const [uploadCertificates, { isLoading: isUploading }] = useUploadCertificatesMutation();
  
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');

  const stats = statsData?.data?.stats;
  const certificates = certificatesData?.data?.certificates || [];

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (
        file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        file.type === 'application/vnd.ms-excel'
      ) {
        setSelectedFile(file);
        setUploadError('');
      } else {
        setUploadError('Please select an Excel file (.xlsx or .xls)');
        setSelectedFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadError('Please select a file');
      return;
    }

    try {
      const result = await uploadCertificates(selectedFile).unwrap();
      setUploadSuccess(result.message || 'Certificates uploaded successfully!');
      setUploadError('');
      setSelectedFile(null);
      setUploadDialogOpen(false);
      refetch();
      setTimeout(() => setUploadSuccess(''), 5000);
    } catch (err) {
      setUploadError(err.data?.message || 'Upload failed. Please check the file format.');
      setUploadSuccess('');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1">
          Admin Dashboard
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            startIcon={<UploadIcon />}
            onClick={() => setUploadDialogOpen(true)}
          >
            Upload Certificates
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => refetch()}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {uploadSuccess && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setUploadSuccess('')}>
          {uploadSuccess}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Certificates
              </Typography>
              <Typography variant="h4">
                {statsLoading ? <CircularProgress size={24} /> : stats?.totalCertificates || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Verified Certificates
              </Typography>
              <Typography variant="h4" color="success.main">
                {statsLoading ? <CircularProgress size={24} /> : stats?.verifiedCertificates || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Pending Certificates
              </Typography>
              <Typography variant="h4" color="warning.main">
                {statsLoading ? <CircularProgress size={24} /> : stats?.pendingCertificates || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Admins
              </Typography>
              <Typography variant="h4">
                {statsLoading ? <CircularProgress size={24} /> : stats?.totalAdmins || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Certificates Table */}
      <Paper>
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            All Certificates
          </Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Certificate ID</TableCell>
                <TableCell>Student Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Domain</TableCell>
                <TableCell>Start Date</TableCell>
                <TableCell>End Date</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {certsLoading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : certificates.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    No certificates found
                  </TableCell>
                </TableRow>
              ) : (
                certificates.map((cert) => (
                  <TableRow key={cert._id}>
                    <TableCell>{cert.certificateId}</TableCell>
                    <TableCell>{cert.studentName}</TableCell>
                    <TableCell>{cert.email}</TableCell>
                    <TableCell>{cert.internshipDomain}</TableCell>
                    <TableCell>
                      {new Date(cert.startDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {new Date(cert.endDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          color:
                            cert.status === 'verified'
                              ? 'success.main'
                              : cert.status === 'pending'
                              ? 'warning.main'
                              : 'error.main',
                          fontWeight: 'bold',
                        }}
                      >
                        {cert.status.toUpperCase()}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Upload Certificates (Excel File)</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Please upload an Excel file (.xlsx or .xls) with the following columns:
            certificateId, studentName, email, internshipDomain, startDate, endDate
          </Typography>
          
          {uploadError && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setUploadError('')}>
              {uploadError}
            </Alert>
          )}

          <TextField
            type="file"
            inputProps={{ accept: '.xlsx,.xls' }}
            onChange={handleFileChange}
            fullWidth
            sx={{ mt: 2 }}
          />

          {selectedFile && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Selected file: {selectedFile.name}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleUpload}
            variant="contained"
            disabled={!selectedFile || isUploading}
            startIcon={isUploading ? <CircularProgress size={20} /> : <UploadIcon />}
          >
            {isUploading ? 'Uploading...' : 'Upload'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminDashboard;

