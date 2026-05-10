using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public class IntelligenceProjectDbContext : DbContext
    {
        public IntelligenceProjectDbContext(DbContextOptions<IntelligenceProjectDbContext> options)
            : base(options)
        {
        }

        public DbSet<AnswerSheet> AnswerSheets { get; set; }
        public DbSet<Article> Articles { get; set; }
        public DbSet<ArticleAttachment> ArticleAttachments { get; set; }
        public DbSet<AspNetRole> AspNetRoles { get; set; }
        public DbSet<AspNetUserRole> AspNetUserRoles { get; set; }
        public DbSet<AspNetUser> AspNetUsers { get; set; }
        public DbSet<BookInfo> BookInfos { get; set; }
        public DbSet<CallCenterVerificationCode> CallCenterVerificationCodes { get; set; }
        public DbSet<Category> Categoris { get; set; }
        public DbSet<City> Cities { get; set; }
        public DbSet<Comment> Comments { get; set; }
        public DbSet<ComprehensiveTest> ComprehensiveTests { get; set; }
        public DbSet<Course> Courses { get; set; }
        public DbSet<CourseGrade> CourseGrades { get; set; }
        public DbSet<CourseHardLevelLimit> CourseHardLevelLimits { get; set; }
        public DbSet<CoursePackage> CoursePackages { get; set; }
        public DbSet<Discount> Discounts { get; set; }
        public DbSet<DuelExams> DuelExamss { get; set; }
        public DbSet<DuelExamsDetails> DuelExamsDetails { get; set; }
        public DbSet<EditedQuestion> EditedQuestions { get; set; }
        public DbSet<EducationPeriod> EducationPeriods { get; set; }
        public DbSet<Exam> Exams { get; set; }
        public DbSet<ExamQuestion> ExamQuestions { get; set; }
        public DbSet<GeneralCourse> GeneralCourses { get; set; }
        public DbSet<Grade> Grades { get; set; }
        public DbSet<KanoonBookAnswerSheet> KanoonBookAnswerSheets { get; set; }
        public DbSet<KanoonBookAnswerSheetHistory> KanoonBookAnswerSheetHistorys { get; set; }
        public DbSet<KanoonBookDate> KanoonBookDates { get; set; }
        public DbSet<KanoonBookLog> KanoonBookLogs { get; set; }
        public DbSet<KanoonBookExtraDate> KanoonBookExtraDates { get; set; }
        public DbSet<KanoonSubjectsTranscript> KanoonSubjectsTranscripts { get; set; }
        public DbSet<Like> Likes { get; set; }
        public DbSet<NorouzGoal> NorouzGoals { get; set; }
        public DbSet<OnlineExamDetaile> OnlineExamDetailes { get; set; }
        public DbSet<OnlineLevel> OnlineLevels { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderDetail> OrderDetails { get; set; }
        public DbSet<Package> Packages { get; set; }
        public DbSet<PackageItem> PackageItems { get; set; }
        public DbSet<Payment> Payments { get; set; }
        public DbSet<PellekanLikeQuestion> PellekanLikeQuestions { get; set; }
        public DbSet<PishraftVideo> PishraftVideos { get; set; }
        public DbSet<PlanTestDate> PlanTestDates { get; set; }
        public DbSet<PlanTopic> PlanTopics { get; set; }
        public DbSet<Question> Questions { get; set; }
        public DbSet<QuestionEditorial> QuestionEditorials { get; set; }
        public DbSet<QuestionKanonBook> QuestionKanonBooks { get; set; }
        public DbSet<QuestionKind> QuestionKinds { get; set; }
        public DbSet<QuestionObject> QuestionObjects { get; set; }
        public DbSet<QuestionType> QuestionTypes { get; set; }
        public DbSet<SSOAccessAPIToken> SSOAccessAPIToken { get; set; }
        public DbSet<State> States { get; set; }
        public DbSet<Student> Students { get; set; }
        public DbSet<StudentBookLog> StudentBookLogs { get; set; }
        public DbSet<Subject> Subjects { get; set; }
        public DbSet<SupportTicket> SupportTickets { get; set; }
        public DbSet<Tag> Tags { get; set; }
        public DbSet<Teacher> Teachers { get; set; }
        public DbSet<TestAnswerSheet> TestAnswerSheets { get; set; }
        public DbSet<TestCourseGrade> TestCourseGrades { get; set; }
        public DbSet<TestGroup> TestGroups { get; set; }
        public DbSet<TestPlanType> TestPlanTypes { get; set; }
        public DbSet<TestState> TestStates { get; set; }
        public DbSet<TestTranscript> TestTranscripts { get; set; }
        public DbSet<Transaction> Transactions { get; set; }
        public DbSet<Transcript> Transcripts { get; set; }
        public DbSet<UserTransaction> UserTransactions { get; set; }
        public DbSet<DailyRoadMap> DailyRoadMaps { get; set; }



        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Discount has two FK refs to AspNetUser; map each explicitly.
            modelBuilder.Entity<Discount>()
                .HasOne(d => d.AspNetUser)
                .WithMany(u => u.Discounts)
                .HasForeignKey(d => d.UserID)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Discount>()
                .HasOne(d => d.ReferAspNetUser)
                .WithMany()
                .HasForeignKey(d => d.ReferUserID)
                .OnDelete(DeleteBehavior.Restrict);

            // CourseGrade is a join entity with a composite key.
            modelBuilder.Entity<CourseGrade>()
                .HasKey(cg => new { cg.CourseId, cg.GradeId });

            modelBuilder.Entity<CourseGrade>()
                .HasOne(cg => cg.Course)
                .WithMany()
                .HasForeignKey(cg => cg.CourseId);

            modelBuilder.Entity<CourseGrade>()
                .HasOne(cg => cg.Grade)
                .WithMany(g => g.CourseGrades)
                .HasForeignKey(cg => cg.GradeId);

            // QuestionObject uses ObjectId as PK (non-conventional name).
            modelBuilder.Entity<QuestionObject>()
                .HasKey(qo => qo.ObjectId);

            // QuestionEditorial is a join entity with a composite key.
            modelBuilder.Entity<QuestionEditorial>()
                .HasKey(qe => new { qe.QuestionId, qe.CourseId, qe.SubjectId, qe.ObjectId });

            modelBuilder.Entity<QuestionEditorial>()
                .HasOne(qe => qe.Question)
                .WithMany(q => q.QuestionEditorials)
                .HasForeignKey(qe => qe.QuestionId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<QuestionEditorial>()
                .HasOne(qe => qe.Course)
                .WithMany(c => c.QuestionEditorials)
                .HasForeignKey(qe => qe.CourseId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<QuestionEditorial>()
                .HasOne(qe => qe.Subject)
                .WithMany(s => s.QuestionEditorials)
                .HasForeignKey(qe => qe.SubjectId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<QuestionEditorial>()
                .HasOne(qe => qe.QuestionObject)
                .WithMany(qo => qo.QuestionEditorials)
                .HasForeignKey(qe => qe.ObjectId)
                .OnDelete(DeleteBehavior.Restrict);

            // UserRole is a join entity with a composite key.
            modelBuilder.Entity<AspNetUserRole>()
                .HasKey(ur => new { ur.UserId, ur.RoleId });

            modelBuilder.Entity<AspNetUserRole>()
                .HasOne(ur => ur.User)
                .WithMany(u => u.AspNetUserRoles)
                .HasForeignKey(ur => ur.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<AspNetUserRole>()
                .HasOne(ur => ur.Role)
                .WithMany(r => r.AspNetUserRoles)
                .HasForeignKey(ur => ur.RoleId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
