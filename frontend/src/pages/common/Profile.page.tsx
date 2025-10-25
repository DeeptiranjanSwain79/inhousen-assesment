import { useContext, useEffect } from "react";
import { Avatar, Box, Paper, Typography, Divider, Stack } from "@mui/material";
import { LoadingButton } from "@mui/lab";
import { IoIosLogOut } from "react-icons/io";
import AuthLayout from "../../components/wrappers/AuthLayout";
import AuthContext, { type AuthContextType } from "../../contexts/Auth.context";
import NavbarContext from "../../contexts/Navbar.context";
import { red, white1, white3, yellow1 } from "../../utils/themes";

const ProfilePage = () => {
  const { setAuthSidebarActiveText } = useContext(NavbarContext);
  const { user, logout } = useContext(AuthContext) as AuthContextType;

  useEffect(() => {
    setAuthSidebarActiveText("profile");
  }, [setAuthSidebarActiveText]);

  if (!user) {
    return <AuthLayout>{null}</AuthLayout>;
  }

  const userImage = `https://ui-avatars.com/api/?name=${user.firstName}+${
    user.lastName
  }&background=${red.replace("#", "")}&color=${yellow1.replace("#", "")}`;

  return (
    <AuthLayout>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          mt: 3,
          px: { xs: 2, md: 4 },
        }}
      >
        <Paper
          elevation={3}
          sx={{
            width: "100%",
            maxWidth: 500,
            borderRadius: 3,
            p: 3,
            backgroundColor: white3,
          }}
        >
          {/* Avatar and Name */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexDirection: "column",
              textAlign: "center",
              mb: 3,
            }}
          >
            <Avatar
              src={userImage}
              alt={user.firstName}
              sx={{ width: 90, height: 90, mb: 1 }}
            />
            <Typography variant="h6" fontWeight={600} color={red}>
              {user.firstName} {user.lastName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {user.email}
            </Typography>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* User Info */}
          <Stack spacing={1.5}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                First Name
              </Typography>
              <Typography variant="body2" fontWeight={500}>
                {user.firstName}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Last Name
              </Typography>
              <Typography variant="body2" fontWeight={500}>
                {user.lastName}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Email
              </Typography>
              <Typography variant="body2" fontWeight={500}>
                {user.email?.toLowerCase()}
              </Typography>
            </Box>

            {user.phone && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Phone
                </Typography>
                <Typography variant="body2" fontWeight={500}>
                  {user.phone}
                </Typography>
              </Box>
            )}
          </Stack>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ textAlign: "center" }}>
            <LoadingButton
              variant="contained"
              startIcon={<IoIosLogOut size={18} />}
              onClick={logout}
              sx={{
                backgroundColor: red,
                color: white1,
                px: 5,
                py: 1,
                borderRadius: 2,
                fontWeight: 500,
                ":hover": { backgroundColor: red },
              }}
            >
              Log out
            </LoadingButton>
          </Box>
        </Paper>
      </Box>
    </AuthLayout>
  );
};

export default ProfilePage;
