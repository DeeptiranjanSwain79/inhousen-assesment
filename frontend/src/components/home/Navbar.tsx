import React, { useContext, useState, useMemo } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Drawer,
  IconButton,
  Button,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { Link, useNavigate } from "react-router-dom";
import AuthContext, { type AuthContextType } from "../../contexts/Auth.context";
import logo from "../../assets/logo.png";
import { red, white1, white3, yellow1, yellow2 } from "../../utils/themes";
import { APP_NAME } from "../../utils/constants";
import type { UserType } from "../../utils/types";

const UserAction: React.FC<{ user: UserType; onClickRegister: () => void }> = ({
  user,
  onClickRegister,
}) => {
  const userImage = useMemo(
    () =>
      user
        ? `https://ui-avatars.com/api/?name=${user.firstName}+${
            user.lastName
          }&background=${red.replace("#", "")}&color=${yellow1.replace(
            "#",
            ""
          )}`
        : "",
    [user]
  );

  if (user) {
    return (
      <Box
        component={Link}
        to="/profile"
        sx={{
          display: "flex",
          alignItems: "center",
          textDecoration: "none",
          cursor: "pointer",
          gap: 1,
        }}
      >
        <img
          src={userImage}
          alt={user.firstName}
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            objectFit: "cover",
          }}
        />
        <Typography
          variant="subtitle1"
          sx={{ color: red, fontFamily: "Philosopher" }}
        >
          {user.firstName}
        </Typography>
      </Box>
    );
  }

  return (
    <Button
      variant="contained"
      size="small"
      onClick={onClickRegister}
      sx={{
        backgroundColor: yellow1,
        color: white1,
        textTransform: "none",
        fontWeight: 500,
        borderRadius: "8px",
        px: 4,
        py: 1,
        "&:hover": { backgroundColor: yellow2 },
      }}
    >
      Register
    </Button>
  );
};

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useContext(AuthContext) as AuthContextType;

  const handleDrawerToggle = () => setMobileOpen((prev) => !prev);

  return (
    <>
      {/* Top Navbar */}
      <AppBar
        position="static"
        sx={{ backgroundColor: white3, boxShadow: "none" }}
      >
        <Toolbar
          sx={{
            px: { xs: 2, sm: 4 },
            py: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Logo and App Name */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              cursor: "pointer",
            }}
            onClick={() => navigate("/")}
          >
            <img
              src={logo}
              alt="Logo"
              width={40}
              height={40}
              style={{ objectFit: "contain" }}
            />
            <Typography
              variant="h6"
              sx={{ fontWeight: 600, color: red, lineHeight: 1.3 }}
            >
              {APP_NAME}
            </Typography>
          </Box>

          {/* Desktop User Actions */}
          <Box
            sx={{ display: { xs: "none", md: "flex" }, alignItems: "center" }}
          >
            <UserAction
              user={user}
              onClickRegister={() => navigate("/register")}
            />
          </Box>

          {/* Mobile Menu Icon */}
          <Box sx={{ display: { xs: "block", md: "none" } }}>
            <IconButton sx={{ color: red }} onClick={handleDrawerToggle}>
              <MenuIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { width: 240, boxSizing: "border-box", p: 3 },
        }}
      >
        <Box
          onClick={handleDrawerToggle}
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 2,
          }}
        >
          <Typography variant="h6" sx={{ mb: 2, color: red }}>
            {APP_NAME}
          </Typography>

          <UserAction
            user={user}
            onClickRegister={() => navigate("/register")}
          />
        </Box>
      </Drawer>
    </>
  );
};

export default Navbar;
