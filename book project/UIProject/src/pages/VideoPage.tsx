import { Box, Button, Chip, Paper, Stack, Typography } from "@mui/material";
import PlayCircleRoundedIcon from "@mui/icons-material/PlayCircleRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import { Link } from "react-router-dom";
import { videoLessons } from "./videoData";

function VideoPage() {
  return (
    <Box className="video-page">
      <Paper className="day-card video-list-card" elevation={0}>
        <Stack spacing={0.5} className="video-list-header">
          <Typography className="video-list-title">لیست فیلم‌های آموزشی</Typography>
          <Typography className="video-list-subtitle">
            همه درس‌ها در یک صفحه
          </Typography>
        </Stack>

        <Stack spacing={2.25} className="video-lessons">
          {videoLessons.map((lesson) => (
            <Box key={lesson.lesson} className="video-lesson-group">
              <Box className="video-lesson-head">
                <Chip
                  className={`video-lesson-chip ${lesson.colorClass}`}
                  icon={<MenuBookRoundedIcon />}
                  label={lesson.lesson}
                />
              </Box>

              <Stack spacing={1.25} className="video-items">
                {lesson.videos.map((video) => (
                  <Paper key={video.id} className="video-item" elevation={0}>
                    <Box className="video-item-icon">
                      <PlayCircleRoundedIcon />
                    </Box>
                    <Box className="video-item-content">
                      <Typography className="video-item-title">{video.title}</Typography>
                      <Typography className="video-item-teacher">{video.teacher}</Typography>
                      <Box className="video-item-meta">
                        <AccessTimeRoundedIcon />
                        <Typography>{video.duration}</Typography>
                      </Box>
                    </Box>
                    <Button
                      className="video-item-cta"
                      component={Link}
                      to={`/video/${video.id}`}
                    >
                      پخش
                    </Button>
                  </Paper>
                ))}
              </Stack>
            </Box>
          ))}
        </Stack>
      </Paper>
    </Box>
  );
}

export default VideoPage;
