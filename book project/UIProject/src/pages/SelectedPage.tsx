import { Box, Paper, Stack, Typography } from "@mui/material";
import StarRoundedIcon from "@mui/icons-material/StarRounded";

function SelectedPage() {
  return (
    <Box className="selected-page">
      <Paper className="day-card" elevation={0}>
        <Stack spacing={2} alignItems="center" sx={{ py: 6 }}>
          <StarRoundedIcon fontSize="large" />
          <Typography variant="h6">منتخب کنکور</Typography>
          <Typography variant="body2" color="text.secondary">
            این صفحه را با محتوای منتخب کنکور پر می‌کنیم.
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}

export default SelectedPage;
