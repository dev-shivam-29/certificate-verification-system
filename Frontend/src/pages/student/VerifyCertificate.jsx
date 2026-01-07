import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { useGetCertificateQuery } from '../../features/api/certificateApi';

const VerifyCertificate = () => {
  const navigate = useNavigate();
  const [certificateId, setCertificateId] = useState('');
  const [searchId, setSearchId] = useState(null);

  const { data, error, isLoading } = useGetCertificateQuery(searchId, {
    skip: !searchId,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (certificateId.trim()) {
      setSearchId(certificateId.trim());
    }
  };

  const handleViewCertificate = () => {
    if (data?.data?.certificate) {
      navigate(`/certificate/${certificateId}`);
    }
  };

  return (
    <Box>
      <Typography variant="h3" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
        Verify Certificate
      </Typography>

      <Paper elevation={3} sx={{ p: 4, maxWidth: 600, mx: 'auto' }}>
        <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
          Enter Certificate ID to verify
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            label="Certificate ID"
            value={certificateId}
            onChange={(e) => setCertificateId(e.target.value)}
            fullWidth
            required
            placeholder="e.g., CERT-2024-001"
            sx={{ mb: 2 }}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            startIcon={isLoading ? <CircularProgress size={20} /> : <SearchIcon />}
            disabled={isLoading || !certificateId.trim()}
            sx={{ mb: 3 }}
          >
            {isLoading ? 'Verifying...' : 'Verify Certificate'}
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error.data?.message || 'Certificate not found. Please check the Certificate ID.'}
          </Alert>
        )}

        {data?.data?.certificate && (
          <Alert severity="success" sx={{ mt: 2 }}>
            <Typography variant="body1" sx={{ mb: 1, fontWeight: 'bold' }}>
              Certificate Verified Successfully!
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              <strong>Student Name:</strong> {data.data.certificate.studentName}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              <strong>Domain:</strong> {data.data.certificate.internshipDomain}
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              <strong>Status:</strong> {data.data.certificate.status}
            </Typography>
            <Button
              variant="contained"
              color="success"
              fullWidth
              onClick={handleViewCertificate}
            >
              View & Download Certificate
            </Button>
          </Alert>
        )}
      </Paper>
    </Box>
  );
};

export default VerifyCertificate;

