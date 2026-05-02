import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  AppBar, Toolbar, Typography, Avatar, IconButton, Badge, Tooltip,
  Drawer, List, ListItemButton, ListItemIcon, ListItemText, Box, Divider
} from '@mui/material'
import { Menu, LogOut, Bell, GraduationCap, BarChart3, Shield, Users } from 'lucide-react'
import { useAuthStore } from '@/store/auth.store'
import { authApi } from '@/api/auth'

interface NavItem { label: string; to: string; icon: React.ReactNode }

export default function AppLayout() {
  const { user, refreshToken, logout } = useAuthStore()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const handleLogout = async () => {
    if (refreshToken) await authApi.logout(refreshToken).catch(() => null)
    logout()
    navigate('/login')
  }

  const userFullName = user ? `${user.prenom} ${user.nom}` : ''
  const isAdmin = user?.role === 'ADMIN'
  const appBarBg = isAdmin ? '#4c1d95' : '#0f2e5c'
  const goldBorder = isAdmin ? 'rgba(167,139,250,0.5)' : 'rgba(200,150,12,0.7)'

  const navItems: NavItem[] = [
    ...(user?.role === 'ENSEIGNANT' || isAdmin
      ? [{ label: 'Tableau de bord', to: '/dashboard', icon: <BarChart3 className="w-4 h-4" /> }]
      : []),
    ...(isAdmin
      ? [
          { label: 'Administration', to: '/admin', icon: <Shield className="w-4 h-4" /> },
          { label: 'Utilisateurs', to: '/admin/users', icon: <Users className="w-4 h-4" /> },
        ]
      : []),
  ]

  const initials = userFullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="min-h-screen" style={{ background: '#f1f5f9' }}>
      <AppBar position="fixed" elevation={0} style={{ background: appBarBg, zIndex: 1200 }}>
        <Toolbar>
          <IconButton
            edge="start"
            onClick={() => setDrawerOpen(true)}
            sx={{ color: 'white', mr: 1, display: { md: 'none' } }}
          >
            <Menu className="w-5 h-5" />
          </IconButton>

          <div className="flex items-center gap-3 mr-6">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(200,150,12,0.2)', border: `2px solid ${goldBorder}` }}
            >
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2, color: 'white' }}>
                FST Marrakech
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.65, lineHeight: 1, color: 'white' }}>
                SmartAttend
              </Typography>
            </div>
          </div>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1 flex-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '6px 12px', borderRadius: 8,
                  color: 'white', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 500,
                  background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                  transition: 'background 0.2s',
                })}
              >
                {item.icon}
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="flex-1 md:flex-none" />

          <Badge badgeContent={0} color="error" sx={{ mr: 1 }}>
            <IconButton sx={{ color: 'white' }}>
              <Bell className="w-5 h-5" />
            </IconButton>
          </Badge>

          <Avatar
            sx={{
              width: 34, height: 34, mr: 1.5,
              background: 'rgba(255,255,255,0.15)',
              border: `2px solid ${goldBorder}`,
              fontSize: '0.75rem', color: 'white',
            }}
          >
            {initials}
          </Avatar>

          <div className="hidden sm:block mr-2">
            <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2, color: 'white' }}>
              {userFullName}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.65, color: 'white' }}>
              {user?.role}
            </Typography>
          </div>

          <Tooltip title="Se déconnecter">
            <IconButton onClick={handleLogout} sx={{ color: 'white' }}>
              <LogOut className="w-5 h-5" />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 260, background: appBarBg, height: '100%', color: 'white' }}>
          <div className="p-4 flex items-center gap-3">
            <Avatar sx={{ width: 44, height: 44, background: 'rgba(255,255,255,0.15)', fontSize: '0.9rem', color: 'white' }}>
              {initials}
            </Avatar>
            <div>
              <p className="font-semibold text-sm text-white">{userFullName}</p>
              <p className="text-xs text-white opacity-60">{user?.role}</p>
            </div>
          </div>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.12)' }} />
          <List>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                style={{ textDecoration: 'none' }}
                onClick={() => setDrawerOpen(false)}
              >
                <ListItemButton sx={{ color: 'white' }}>
                  <ListItemIcon sx={{ color: 'white', minWidth: 36 }}>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.label} primaryTypographyProps={{ sx: { color: 'white' } }} />
                </ListItemButton>
              </NavLink>
            ))}
            <Divider sx={{ borderColor: 'rgba(255,255,255,0.12)', my: 1 }} />
            <ListItemButton onClick={handleLogout} sx={{ color: 'white' }}>
              <ListItemIcon sx={{ color: 'white', minWidth: 36 }}>
                <LogOut className="w-5 h-5" />
              </ListItemIcon>
              <ListItemText primary="Déconnexion" />
            </ListItemButton>
          </List>
        </Box>
      </Drawer>

      <div className="pt-16">
        <Outlet />
      </div>
    </div>
  )
}
