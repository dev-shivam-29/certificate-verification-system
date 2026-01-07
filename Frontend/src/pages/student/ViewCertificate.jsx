import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  CircularProgress,
  Alert,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import { Download as DownloadIcon, ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { useGetCertificateQuery, useLazyDownloadCertificateQuery } from '../../features/api/certificateApi';

const ViewCertificate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error, isLoading } = useGetCertificateQuery(id);
  const [downloadCertificate, { isLoading: isDownloading }] = useLazyDownloadCertificateQuery();

  const certificate = data?.data?.certificate;

  const handleDownload = async () => {
    try {
      await downloadCertificate(id).unwrap();
    } catch (err) {
      console.error('Download error:', err);
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !certificate) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error?.data?.message || 'Certificate not found'}
        </Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/verify')}>
          Back to Verification
        </Button>
      </Box>
    );
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Box>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/verify')}
        sx={{ mb: 3 }}
      >
        Back to Verification
      </Button>

      <Paper elevation={3} sx={{ p: 4, maxWidth: 900, mx: 'auto' }}>
        <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
          Certificate Details
        </Typography>

        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Certificate ID
                </Typography>
                <Typography variant="h6">{certificate.certificateId}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Status
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    color:
                      certificate.status === 'verified'
                        ? 'success.main'
                        : certificate.status === 'pending'
                        ? 'warning.main'
                        : 'error.main',
                  }}
                >
                  {certificate.status.toUpperCase()}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Student Name
                </Typography>
                <Typography variant="h5">{certificate.studentName}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Email
                </Typography>
                <Typography variant="body1">{certificate.email}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Internship Domain
                </Typography>
                <Typography variant="body1">{certificate.internshipDomain}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Start Date
                </Typography>
                <Typography variant="body1">{formatDate(certificate.startDate)}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  End Date
                </Typography>
                <Typography variant="body1">{formatDate(certificate.endDate)}</Typography>
              </CardContent>
            </Card>
          </Grid>

          {certificate.issuedAt && (
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Issued At
                  </Typography>
                  <Typography variant="body1">{formatDate(certificate.issuedAt)}</Typography>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 4 }}>
          <Button
            variant="contained"
            size="large"
            startIcon={isDownloading ? <CircularProgress size={20} /> : <DownloadIcon />}
            onClick={handleDownload}
            disabled={isDownloading}
          >
            {isDownloading ? 'Downloading...' : 'Download PDF'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default ViewCertificate;

