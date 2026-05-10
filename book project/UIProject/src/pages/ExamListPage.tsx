import { useState } from "react";
import { Box, Button, Paper, Stack, Tab, Tabs, Typography } from "@mui/material";
import QuizRoundedIcon from "@mui/icons-material/QuizRounded";
import { useNavigate } from "react-router-dom";

function ExamListPage() {
  const [examTab, setExamTab] = useState(0);
  const navigate = useNavigate();

  const examLists = [
    {
      title: "آزمون صبحانه",
      date: "امروز",
      items: [
        {
          id: "quiz-breakfast-sample",
          title: "آزمون صبحانه (نمونه)",
          meta: "۱۵ سؤال • ۱۲ دقیقه",
          date: "امروز",
          cta: "شروع آزمون",
          icon: <QuizRoundedIcon />,
        },
        {
          id: "quiz-math-3",
          title: "آزمون صبحانه ریاضی ۳",
          meta: "۱۵ سؤال • ۱۲ دقیقه",
          date: "امروز",
          cta: "شروع آزمون",
          icon: <QuizRoundedIcon />,
        },
        {
          id: "quiz-chem-3-breakfast",
          title: "آزمون صبحانه شیمی ۳",
          meta: "۱۵ سؤال • ۱۲ دقیقه",
          date: "امروز",
          cta: "شروع آزمون",
          icon: <QuizRoundedIcon />,
        },
      ],
    },
    {
      title: "آزمون زرد",
      date: "شنبه ۱۱ بهمن",
      items: [
        {
          id: "quiz-chem-3",
          title: "آزمون زرد شیمی ۳",
          meta: "۲۵ سؤال • ۲۰ دقیقه",
          date: "شنبه ۱۱ بهمن",
          cta: "شروع آزمون",
          icon: <QuizRoundedIcon />,
        },
        {
          id: "quiz-bio-3",
          title: "آزمون زرد زیست ۳",
          meta: "۲۰ سؤال • ۱۸ دقیقه",
          date: "شنبه ۱۱ بهمن",
          cta: "شروع آزمون",
          icon: <QuizRoundedIcon />,
        },
      ],
    },
  ];

  return (
    <Box className="exam-page">
      <Tabs
        value={examTab}
        onChange={(_, value) => setExamTab(value)}
        className="exam-tabs"
        variant="fullWidth"
      >
        <Tab label="آزمون صبحانه" />
        <Tab label="آزمون زرد" />
      </Tabs>
      <Paper className="day-card exam-card" elevation={0}>
        <Box className="day-card-header" />
        <Stack spacing={2} className="day-items">
          {examLists[examTab].items.map((item) => (
            <Paper key={item.id} className="plan-item" elevation={0}>
              <Box className="plan-item-icon">{item.icon}</Box>
              <Box className="plan-item-info">
                <Typography className="plan-item-title">{item.title}</Typography>
                <Typography className="plan-item-date">{item.date}</Typography>
                <Typography className="plan-item-meta">{item.meta}</Typography>
              </Box>
              <Button
                variant="contained"
                size="small"
                className="plan-item-cta exam-start-button"
                onClick={() => navigate("/exam")}
              >
                {item.cta}
              </Button>
            </Paper>
          ))}
        </Stack>
      </Paper>
    </Box>
  );
}

export default ExamListPage;
