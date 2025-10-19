import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Chip,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  People,
  LocalHospital,
  Assignment,
  Medication,
  Biotech,
  CalendarToday,
  AccountCircle,
  Logout,
  SwapHoriz,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getMenuItems = () => {
    const commonItems = [
      { icon: <Dashboard />, text: 'Dashboard', path: '/' },
    ];

    const roleSpecificItems: Record<string, any[]> = {
      admin: [
        { icon: <People />, text: 'Staff Management', path: '/staff' },
        { icon: <LocalHospital />, text: 'Patients', path: '/patients' },
        { icon: <Assignment />, text: 'Reports', path: '/reports' },
      ],
      doctor: [
        { icon: <LocalHospital />, text: 'My Patients', path: '/patients' },
        { icon: <CalendarToday />, text: 'Appointments', path: '/appointments' },
        { icon: <SwapHoriz />, text: 'Pending Transfers', path: '/transfers' },
        { icon: <Assignment />, text: 'Medical Records', path: '/records' },
        { icon: <Biotech />, text: 'Lab Tests', path: '/lab-tests' },
      ],
      nurse: [
        { icon: <LocalHospital />, text: 'Patients', path: '/patients' },
        { icon: <Assignment />, text: 'Care Notes', path: '/care-notes' },
        { icon: <Medication />, text: 'Medications', path: '/medications' },
      ],
      lab_technician: [
        { icon: <Biotech />, text: 'Lab Tests', path: '/lab-tests' },
        { icon: <Assignment />, text: 'Test Results', path: '/results' },
      ],
      pharmacist: [
        { icon: <Medication />, text: 'Prescriptions', path: '/prescriptions' },
        { icon: <Assignment />, text: 'Inventory', path: '/inventory' },
      ],
      receptionist: [
        { icon: <CalendarToday />, text: 'Appointments', path: '/appointments' },
        { icon: <LocalHospital />, text: 'Patients', path: '/patients' },
      ],
    };

    return [
      ...commonItems,
      ...(user?.role ? roleSpecificItems[user.role] || [] : []),
    ];
  };

  const getRoleColor = (role: string) => {
    const colors: Record<string, 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error'> = {
      admin: 'error',
      doctor: 'primary',
      nurse: 'success',
      lab_technician: 'secondary',
      pharmacist: 'warning',
      receptionist: 'default',
    };
    return colors[role] || 'default';
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setDrawerOpen(!drawerOpen)}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>

          <LocalHospital sx={{ mr: 1 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Vijay Health Care
          </Typography>

          <Chip
            label={user?.role?.replace('_', ' ').toUpperCase()}
            color={getRoleColor(user?.role || '')}
            size="small"
            sx={{ mr: 2, textTransform: 'capitalize' }}
          />

          <IconButton
            color="inherit"
            onClick={(e) => setAnchorEl(e.currentTarget)}
          >
            <AccountCircle />
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
          >
            <MenuItem disabled>
              <Typography variant="subtitle2">{user?.fullName}</Typography>
            </MenuItem>
            <MenuItem disabled>
              <Typography variant="caption" color="text.secondary">
                {user?.email}
              </Typography>
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <Logout fontSize="small" />
              </ListItemIcon>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="persistent"
        open={drawerOpen}
        sx={{
          width: 240,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: 240,
            boxSizing: 'border-box',
          },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto', mt: 2 }}>
          <List>
            {getMenuItems().map((item, index) => (
              <ListItem button key={index} onClick={() => navigate(item.path)}>
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 0,
          ml: drawerOpen ? 0 : '-240px',
          transition: 'margin 0.3s',
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
};
