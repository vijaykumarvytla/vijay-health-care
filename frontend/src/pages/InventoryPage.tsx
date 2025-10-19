import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  InputAdornment,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress,
} from '@mui/material';
import { Search, Add, Warning, CheckCircle, Inventory2 } from '@mui/icons-material';

// Mock inventory data
const mockInventory = [
  { id: 1, name: 'Amoxicillin 500mg', category: 'Antibiotic', stock: 450, minStock: 200, expiryDate: '2026-03-15', location: 'Shelf A-12' },
  { id: 2, name: 'Ibuprofen 200mg', category: 'Pain Reliever', stock: 1200, minStock: 500, expiryDate: '2025-12-20', location: 'Shelf B-05' },
  { id: 3, name: 'Metformin 1000mg', category: 'Diabetes', stock: 180, minStock: 200, expiryDate: '2026-06-10', location: 'Shelf C-08' },
  { id: 4, name: 'Lisinopril 10mg', category: 'Blood Pressure', stock: 320, minStock: 150, expiryDate: '2025-11-30', location: 'Shelf A-18' },
  { id: 5, name: 'Atorvastatin 40mg', category: 'Cholesterol', stock: 95, minStock: 100, expiryDate: '2026-02-28', location: 'Shelf B-22' },
  { id: 6, name: 'Omeprazole 20mg', category: 'Gastric', stock: 550, minStock: 200, expiryDate: '2026-08-15', location: 'Shelf C-15' },
  { id: 7, name: 'Albuterol Inhaler', category: 'Respiratory', stock: 75, minStock: 80, expiryDate: '2025-10-05', location: 'Refrigerator R1' },
  { id: 8, name: 'Insulin Glargine', category: 'Diabetes', stock: 45, minStock: 50, expiryDate: '2025-09-20', location: 'Refrigerator R2' },
];

export const InventoryPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredInventory = mockInventory.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStockStatus = (stock: number, minStock: number) => {
    const percentage = (stock / (minStock * 2)) * 100;
    if (stock < minStock) return { color: 'error', label: 'Low Stock', icon: <Warning /> };
    if (percentage < 75) return { color: 'warning', label: 'Moderate', icon: <Warning /> };
    return { color: 'success', label: 'Good', icon: <CheckCircle /> };
  };

  const lowStockCount = mockInventory.filter((item) => item.stock < item.minStock).length;
  const totalItems = mockInventory.length;
  const totalStock = mockInventory.reduce((sum, item) => sum + item.stock, 0);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Medication Inventory
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Monitor and manage medication stock levels
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Inventory2 color="primary" />
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Total Items
                  </Typography>
                  <Typography variant="h4">
                    {totalItems}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CheckCircle color="success" />
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Total Stock Units
                  </Typography>
                  <Typography variant="h4" color="success.main">
                    {totalStock.toLocaleString()}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Warning color="error" />
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Low Stock Items
                  </Typography>
                  <Typography variant="h4" color="error.main">
                    {lowStockCount}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Warning color="warning" />
                <Box>
                  <Typography color="text.secondary" variant="body2">
                    Expiring Soon
                  </Typography>
                  <Typography variant="h4" color="warning.main">
                    2
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                placeholder="Search by medication name or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button variant="contained" fullWidth startIcon={<Add />}>
                Add New Item
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Medication Name</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Current Stock</TableCell>
              <TableCell>Min. Stock</TableCell>
              <TableCell>Stock Status</TableCell>
              <TableCell>Expiry Date</TableCell>
              <TableCell>Location</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredInventory.map((item) => {
              const status = getStockStatus(item.stock, item.minStock);
              const stockPercentage = Math.min((item.stock / (item.minStock * 2)) * 100, 100);

              return (
                <TableRow key={item.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {item.name}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={item.category} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {item.stock} units
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={stockPercentage}
                        color={status.color as any}
                        sx={{ mt: 0.5, height: 6, borderRadius: 3 }}
                      />
                    </Box>
                  </TableCell>
                  <TableCell>{item.minStock}</TableCell>
                  <TableCell>
                    <Chip
                      icon={status.icon}
                      label={status.label}
                      color={status.color as any}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {new Date(item.expiryDate).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">
                      {item.location}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                      <Button variant="outlined" size="small">
                        Adjust
                      </Button>
                      {item.stock < item.minStock && (
                        <Button variant="contained" size="small" color="warning">
                          Reorder
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {filteredInventory.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Inventory2 sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography color="text.secondary">
            {searchTerm ? 'No inventory items found matching your search.' : 'No inventory items found.'}
          </Typography>
        </Box>
      )}
    </Box>
  );
};
