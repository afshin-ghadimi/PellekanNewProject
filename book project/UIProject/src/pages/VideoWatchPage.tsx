import { Box, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import ThumbUpOffAltRoundedIcon from "@mui/icons-material/ThumbUpOffAltRounded";
import PlaylistAddRoundedIcon from "@mui/icons-material/PlaylistAddRounded";
import PlayCircleRoundedIcon from "@mui/icons-material/PlayCircleRounded";
import { Link, Navigate, useParams } from "react-router-dom";
import { allVideos } from "./videoData";

function VideoWatchPage() {
  const { videoId } = useParams();
  const activeVideo = allVideos.find((video) => video.id === videoId);
  const sampleVideoUrl = "/videos/sample.mp4";

  if (!activeVideo) {
    return <Navigate to="/video" replace />;
  }

  const relatedVideos = allVideos.filter((video) => video.id !== activeVideo.id).slice(0, 6);
  const comments = [
    { id: 1, name: "مهدی", text: "این ویدیو خیلی زرد خوبی داشت، مخصوصا مثال آخر." },
    { id: 2, name: "زهرا", text: "ممنون از تدریس خوبتون، لطفا تمرین مشابه بیشتری بگذارید." },
    { id: 3, name: "امین", text: "قسمت تست‌زنی عالی بود، زمان پاسخگویی من خیلی بهتر شد." },
  ];

  return (
    <Box className="video-watch-page">
      <Paper className="day-card video-watch-main-card" elevation={0}>
        <Box className="video-watch-player">
          <video className="video-watch-player-media" controls preload="metadata">
            <source src={sampleVideoUrl} type="video/mp4" />
          </video>
        </Box>

        <Typography className="video-watch-title">{activeVideo.title}</Typography>

        <Box className="video-watch-meta-row">
          <Typography className="video-watch-meta">
            {activeVideo.views} بازدید • {activeVideo.publishedAt}
          </Typography>
          <Stack direction="row" spacing={1} className="video-watch-actions">
            <Button className="video-watch-action-btn">
              <ThumbUpOffAltRoundedIcon />
            </Button>
            <Button className="video-watch-action-btn">
              <PlaylistAddRoundedIcon />
            </Button>
          </Stack>
        </Box>

        <Paper className="video-watch-channel" elevation={0}>
          <Box className="video-watch-channel-avatar">{activeVideo.lesson.slice(0, 1)}</Box>
          <Box className="video-watch-channel-info">
            <Typography className="video-watch-channel-name">{activeVideo.teacher}</Typography>
            <Typography className="video-watch-channel-meta">دبیر {activeVideo.lesson}</Typography>
          </Box>
        </Paper>

        <Paper className="video-watch-description" elevation={0}>
          <Typography className="video-watch-description-title">توضیحات ویدیو</Typography>
          <Typography className="video-watch-description-text">
            {activeVideo.description}
          </Typography>
        </Paper>

        <Paper className="video-watch-comments" elevation={0}>
          <Typography className="video-watch-comments-title">کامنت‌ها</Typography>
          <Box className="video-watch-comment-form">
            <TextField
              size="small"
              fullWidth
              placeholder="کامنتت رو بنویس..."
              className="video-watch-comment-input"
            />
            <Button className="video-watch-comment-submit">ارسال</Button>
          </Box>
          <Stack spacing={1} className="video-watch-comment-list">
            {comments.map((comment) => (
              <Box key={comment.id} className="video-watch-comment-item">
                <Typography className="video-watch-comment-name">{comment.name}</Typography>
                <Typography className="video-watch-comment-text">{comment.text}</Typography>
              </Box>
            ))}
          </Stack>
        </Paper>
      </Paper>

      <Paper className="day-card video-watch-related-card" elevation={0}>
        <Typography className="video-watch-related-title">ویدیوهای پیشنهادی</Typography>
        <Stack spacing={1.1} className="video-watch-related-list">
          {relatedVideos.map((video) => (
            <Button
              key={video.id}
              className="video-watch-related-item"
              component={Link}
              to={`/video/${video.id}`}
            >
              <Box className="video-watch-related-thumb">
                <PlayCircleRoundedIcon />
              </Box>
              <Box className="video-watch-related-content">
                <Typography className="video-watch-related-item-title">{video.title}</Typography>
                <Typography className="video-watch-related-item-meta">
                  {video.teacher} • {video.duration}
                </Typography>
              </Box>
            </Button>
          ))}
        </Stack>
      </Paper>
    </Box>
  );
}

export default VideoWatchPage;
