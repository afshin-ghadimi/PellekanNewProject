import { Box, Container, IconButton, Typography } from "@mui/material";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import AccountCircleRoundedIcon from "@mui/icons-material/AccountCircleRounded";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import Button from "@mui/material/Button";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  getProgramBrandSuffix,
  getStoredGradeId,
} from "../utils/program-labels";

function DashboardLayout() {
  const location = useLocation();
  const isHome = location.pathname === "/home";
  const gradeId = getStoredGradeId();
  const brandSuffix = getProgramBrandSuffix(gradeId);

  return (
    <Box className="dashboard-root" dir="rtl">
      <Container maxWidth="md" className="dashboard-container">
        <Box className="dashboard-topbar">
          <Box className="topbar-title-wrap">
            {!isHome ? (
              <Link
                to="/home"
                className="topbar-home-link"
                style={{ textDecoration: "none", color: "inherit" }}
                aria-label="بازگشت به خانه"
              >
                <HomeRoundedIcon className="topbar-home-icon" />
              </Link>
            ) : null}
            <Typography
              className="topbar-title"
              component={Link}
              to="/home"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              {`پلکان ${brandSuffix}`}
            </Typography>
          </Box>
          <Box className="topbar-actions">
            <IconButton
              className="topbar-icon"
              aria-label="پروفایل"
              component={Link}
              to="/profile"
            >
              <AccountCircleRoundedIcon />
            </IconButton>
            <Button
              className="topbar-pill"
              aria-label="مقالات"
              component={Link}
              to="/articles"
              startIcon={<ArticleOutlinedIcon />}
            >
              مقالات
            </Button>

            <Button
              className="topbar-pill"
              aria-label="جزوه شخصی"
              component={Link}
              to="/personal-notebook"
              startIcon={<MenuBookRoundedIcon />}
            >
              جزوه شخصی
            </Button>
          </Box>
        </Box>

        <Outlet />
      </Container>
    </Box>
  );
}

export default DashboardLayout;
