using System;
using System.Collections.Generic;
using HandymanServices.Infrastructure.Persistence.Entities;
using Microsoft.EntityFrameworkCore;

namespace HandymanServices.Infrastructure.Persistence;

public partial class HandymanDbContext : DbContext
{
    public HandymanDbContext(DbContextOptions<HandymanDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Admin> Admins { get; set; }

    public virtual DbSet<Assignment> Assignments { get; set; }

    public virtual DbSet<Attendance> Attendances { get; set; }

    public virtual DbSet<Chat> Chats { get; set; }

    public virtual DbSet<ContractDate> ContractDates { get; set; }

    public virtual DbSet<CourseLevelBoost> CourseLevelBoosts { get; set; }

    public virtual DbSet<Customer> Customers { get; set; }

    public virtual DbSet<EnrollmentSkillGrade> EnrollmentSkillGrades { get; set; }

    public virtual DbSet<ExperienceTier> ExperienceTiers { get; set; }

    public virtual DbSet<FavoriteHandyman> FavoriteHandymen { get; set; }

    public virtual DbSet<GradeBoost> GradeBoosts { get; set; }

    public virtual DbSet<HandyManSchedule> HandyManSchedules { get; set; }

    public virtual DbSet<HandyManService> HandyManServices { get; set; }

    public virtual DbSet<Handyman> Handymen { get; set; }

    public virtual DbSet<HandymanCertification> HandymanCertifications { get; set; }

    public virtual DbSet<Institute> Institutes { get; set; }

    public virtual DbSet<InstituteCourse> InstituteCourses { get; set; }

    public virtual DbSet<InstituteTierBoost> InstituteTierBoosts { get; set; }

    public virtual DbSet<Master> Masters { get; set; }

    public virtual DbSet<Masterguide> Masterguides { get; set; }

    public virtual DbSet<MultipleRating> MultipleRatings { get; set; }

    public virtual DbSet<Rating> Ratings { get; set; }

    public virtual DbSet<RegisterStudent> RegisterStudents { get; set; }

    public virtual DbSet<Report> Reports { get; set; }

    public virtual DbSet<Request> Requests { get; set; }

    public virtual DbSet<RequestDatum> RequestData { get; set; }

    public virtual DbSet<RequestSubService> RequestSubServices { get; set; }

    public virtual DbSet<ScheduleSlot> ScheduleSlots { get; set; }

    public virtual DbSet<Service> Services { get; set; }

    public virtual DbSet<SessionEnrollment> SessionEnrollments { get; set; }

    public virtual DbSet<SessionSkill> SessionSkills { get; set; }

    public virtual DbSet<SubService> SubServices { get; set; }

    public virtual DbSet<SubserviceRating> SubserviceRatings { get; set; }

    public virtual DbSet<Training> Trainings { get; set; }

    public virtual DbSet<TrainingSession> TrainingSessions { get; set; }

    public virtual DbSet<User> Users { get; set; }

    public virtual DbSet<VisitingSlot> VisitingSlots { get; set; }

    public virtual DbSet<WorkingDay> WorkingDays { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Admin>(entity =>
        {
            entity.HasKey(e => e.AdminId).HasName("PK__Admin__43AA41418E0355F2");

            entity.ToTable("Admin");

            entity.Property(e => e.AdminId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("admin_id");
            entity.Property(e => e.UserId).HasColumnName("user_id");

            entity.HasOne(d => d.User).WithMany(p => p.Admins)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK__Admin__user_id__5165187F");
        });

        modelBuilder.Entity<Assignment>(entity =>
        {
            entity.HasKey(e => e.AssignmentId).HasName("PK__Assignme__DA891814B6071C3F");

            entity.ToTable("Assignment");

            entity.Property(e => e.AssignmentId).HasColumnName("assignment_id");
            entity.Property(e => e.HandymanId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("handyman_id");
            entity.Property(e => e.Task)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("task");
            entity.Property(e => e.TaskTitle)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("task_title");

            entity.HasOne(d => d.Handyman).WithMany(p => p.Assignments)
                .HasForeignKey(d => d.HandymanId)
                .HasConstraintName("FK__Assignmen__handy__72C60C4A");
        });

        modelBuilder.Entity<Attendance>(entity =>
        {
            entity.HasKey(e => e.AttendanceId).HasName("PK__Attendan__20D6A968625FC7FB");

            entity.ToTable("Attendance");

            entity.Property(e => e.AttendanceId).HasColumnName("attendance_id");
            entity.Property(e => e.AttendanceDate).HasColumnName("attendance_date");
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("created_at");
            entity.Property(e => e.EnrollmentId).HasColumnName("enrollment_id");
            entity.Property(e => e.Status)
                .HasMaxLength(10)
                .IsUnicode(false)
                .HasColumnName("status");
        });

        modelBuilder.Entity<Chat>(entity =>
        {
            entity.HasKey(e => e.ChatId).HasName("PK__Chat__FD040B179AA85047");

            entity.ToTable("Chat");

            entity.Property(e => e.ChatId).HasColumnName("chat_id");
            entity.Property(e => e.DateTime)
                .HasColumnType("datetime")
                .HasColumnName("date_time");
            entity.Property(e => e.ReceiverId)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("receiver_id");
            entity.Property(e => e.SenderId)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("sender_id");
            entity.Property(e => e.Text)
                .IsUnicode(false)
                .HasColumnName("text");
        });

        modelBuilder.Entity<ContractDate>(entity =>
        {
            entity.HasKey(e => e.CdId).HasName("PK__Contract__D551B53662F4AAC3");

            entity.Property(e => e.CdId).HasColumnName("cd_id");
            entity.Property(e => e.ContractDate1).HasColumnName("contract_date");
            entity.Property(e => e.DayId).HasColumnName("day_id");
            entity.Property(e => e.IsAvailable)
                .HasDefaultValue(true)
                .HasColumnName("is_available");
            entity.Property(e => e.ReqId).HasColumnName("req_id");

            entity.HasOne(d => d.Req).WithMany(p => p.ContractDates)
                .HasForeignKey(d => d.ReqId)
                .HasConstraintName("FK_ContractDates_Request");
        });

        modelBuilder.Entity<CourseLevelBoost>(entity =>
        {
            entity.HasKey(e => e.CourseLevelId).HasName("PK__CourseLe__0DC267A15643ED23");

            entity.HasIndex(e => e.CourseLevel, "UQ__CourseLe__B9731B6EF89F8C7B").IsUnique();

            entity.Property(e => e.CourseLevelId).HasColumnName("course_level_id");
            entity.Property(e => e.BoostPercentage).HasColumnName("boost_percentage");
            entity.Property(e => e.CourseLevel)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("course_level");
        });

        modelBuilder.Entity<Customer>(entity =>
        {
            entity.HasKey(e => e.CustomerId).HasName("PK__Customer__CD65CB85E47FE11B");

            entity.ToTable("Customer");

            entity.Property(e => e.CustomerId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("customer_id");
            entity.Property(e => e.Rating)
                .HasColumnType("decimal(3, 2)")
                .HasColumnName("rating");
            entity.Property(e => e.Status).HasColumnName("status");
            entity.Property(e => e.UserId).HasColumnName("user_id");
        });

        modelBuilder.Entity<EnrollmentSkillGrade>(entity =>
        {
            entity.HasKey(e => e.GradeId).HasName("PK__Enrollme__3A8F732C1358BBF9");

            entity.HasIndex(e => new { e.EnrollmentId, e.SessionSkillId }, "UQ_Enrollment_Skill").IsUnique();

            entity.Property(e => e.GradeId).HasColumnName("grade_id");
            entity.Property(e => e.EnrollmentId).HasColumnName("enrollment_id");
            entity.Property(e => e.Grade)
                .HasMaxLength(2)
                .IsUnicode(false)
                .HasColumnName("grade");
            entity.Property(e => e.SessionSkillId).HasColumnName("session_skill_id");

            entity.HasOne(d => d.Enrollment).WithMany(p => p.EnrollmentSkillGrades)
                .HasForeignKey(d => d.EnrollmentId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_EnrollmentSkillGrades_Enrollment");

            entity.HasOne(d => d.SessionSkill).WithMany(p => p.EnrollmentSkillGrades)
                .HasForeignKey(d => d.SessionSkillId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_EnrollmentSkillGrades_SessionSkill");
        });

        modelBuilder.Entity<ExperienceTier>(entity =>
        {
            entity.HasKey(e => e.ExptierId).HasName("PK__Experien__4D48EDB806E41CA1");

            entity.Property(e => e.ExptierId).HasColumnName("Exptier_id");
            entity.Property(e => e.BoostPercentage).HasColumnName("boost_percentage");
            entity.Property(e => e.TierName)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("tier_name");
        });

        modelBuilder.Entity<FavoriteHandyman>(entity =>
        {
            entity.HasKey(e => e.FavId).HasName("PK__Favorite__37AAF6FE709EC6E6");

            entity.ToTable("FavoriteHandyman");

            entity.Property(e => e.FavId).HasColumnName("fav_id");
            entity.Property(e => e.CustomerId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("customer_id");
            entity.Property(e => e.HandymanId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("handyman_id");

            entity.HasOne(d => d.Customer).WithMany(p => p.FavoriteHandymen)
                .HasForeignKey(d => d.CustomerId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Fav_Customer");

            entity.HasOne(d => d.Handyman).WithMany(p => p.FavoriteHandymen)
                .HasForeignKey(d => d.HandymanId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Fav_Handyman");
        });

        modelBuilder.Entity<GradeBoost>(entity =>
        {
            entity.HasKey(e => e.GradeBoostId).HasName("PK__GradeBoo__33A6B380F79DC2DD");

            entity.HasIndex(e => e.Grade, "UQ__GradeBoo__28A8317667D97D91").IsUnique();

            entity.Property(e => e.GradeBoostId).HasColumnName("grade_boost_id");
            entity.Property(e => e.BoostPercentage).HasColumnName("boost_percentage");
            entity.Property(e => e.Grade)
                .HasMaxLength(1)
                .IsUnicode(false)
                .IsFixedLength()
                .HasColumnName("grade");
        });

        modelBuilder.Entity<HandyManSchedule>(entity =>
        {
            entity.HasKey(e => e.HandymanScheduleId).HasName("PK__HandyMan__79B36669498B4D20");

            entity.ToTable("HandyManSchedule");

            entity.Property(e => e.HandymanScheduleId).HasColumnName("HandymanSchedule_id");
            entity.Property(e => e.DayId).HasColumnName("day_id");
            entity.Property(e => e.HandymanId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("handyman_id");
            entity.Property(e => e.SlotId).HasColumnName("slot_id");
            entity.Property(e => e.Status).HasColumnName("status");

            entity.HasOne(d => d.Day).WithMany(p => p.HandyManSchedules)
                .HasForeignKey(d => d.DayId)
                .HasConstraintName("FK__HandyManS__day_i__5AEE82B9");

            entity.HasOne(d => d.Handyman).WithMany(p => p.HandyManSchedules)
                .HasForeignKey(d => d.HandymanId)
                .HasConstraintName("FK__HandyManS__handy__60A75C0F");

            entity.HasOne(d => d.Slot).WithMany(p => p.HandyManSchedules)
                .HasForeignKey(d => d.SlotId)
                .HasConstraintName("FK__HandyManS__slot___5BE2A6F2");
        });

        modelBuilder.Entity<HandyManService>(entity =>
        {
            entity.HasKey(e => e.HsId).HasName("PK__HandyMan__5B25730CAA8B8FD3");

            entity.ToTable("HandyManService");

            entity.Property(e => e.HsId).HasColumnName("hs_id");
            entity.Property(e => e.HandymanId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("handyman_id");
            entity.Property(e => e.Price)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("price");
            entity.Property(e => e.ServiceId).HasColumnName("service_id");
            entity.Property(e => e.SubServiceId).HasColumnName("sub_service_id");

            entity.HasOne(d => d.Handyman).WithMany(p => p.HandyManServices)
                .HasForeignKey(d => d.HandymanId)
                .HasConstraintName("FK_HandyManService_Handyman");

            entity.HasOne(d => d.Service).WithMany(p => p.HandyManServices)
                .HasForeignKey(d => d.ServiceId)
                .HasConstraintName("FK__HandyManS__servi__5DCAEF64");

            entity.HasOne(d => d.SubService).WithMany(p => p.HandyManServices)
                .HasForeignKey(d => d.SubServiceId)
                .HasConstraintName("FK__HandyManS__sub_s__5EBF139D");
        });

        modelBuilder.Entity<Handyman>(entity =>
        {
            entity.HasKey(e => e.HandymanId).HasName("PK__Handyman__8DB9F968659393E5");

            entity.ToTable("Handyman");

            entity.Property(e => e.HandymanId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("handyman_id");
            entity.Property(e => e.Radius).HasColumnName("radius");
            entity.Property(e => e.Rating)
                .HasColumnType("decimal(3, 2)")
                .HasColumnName("rating");
            entity.Property(e => e.Status).HasColumnName("status");
            entity.Property(e => e.UserId).HasColumnName("user_id");

            entity.HasOne(d => d.User).WithMany(p => p.Handymen)
                .HasForeignKey(d => d.UserId)
                .HasConstraintName("FK__Handyman__user_i__4BAC3F29");
        });

        modelBuilder.Entity<HandymanCertification>(entity =>
        {
            entity.HasKey(e => e.CertificationId).HasName("PK__handyman__185D5AECCD6A7DDC");

            entity.ToTable("handyman_certification");

            entity.Property(e => e.CertificationId).HasColumnName("certification_id");
            entity.Property(e => e.CertificationPath)
                .IsUnicode(false)
                .HasColumnName("certification_path");
            entity.Property(e => e.ExperienceYear).HasColumnName("experience_year");
            entity.Property(e => e.HandymanId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("handyman_id");
            entity.Property(e => e.InstituteId).HasColumnName("institute_id");
            entity.Property(e => e.ServiceId).HasColumnName("service_id");
            entity.Property(e => e.Status).HasColumnName("status");

            entity.HasOne(d => d.Handyman).WithMany(p => p.HandymanCertifications)
                .HasForeignKey(d => d.HandymanId)
                .HasConstraintName("FK__handyman___handy__756D6ECB");

            entity.HasOne(d => d.Institute).WithMany(p => p.HandymanCertifications)
                .HasForeignKey(d => d.InstituteId)
                .HasConstraintName("FK__handyman___insti__7755B73D");

            entity.HasOne(d => d.Service).WithMany(p => p.HandymanCertifications)
                .HasForeignKey(d => d.ServiceId)
                .HasConstraintName("FK__handyman___servi__76619304");
        });

        modelBuilder.Entity<Institute>(entity =>
        {
            entity.HasKey(e => e.InstituteId).HasName("PK__Institut__2A0A74D53C282C29");

            entity.ToTable("Institute");

            entity.Property(e => e.InstituteId).HasColumnName("institute_id");
            entity.Property(e => e.InstituteName)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("institute_name");
            entity.Property(e => e.Ranking).HasColumnName("ranking");
            entity.Property(e => e.UserId).HasColumnName("user_id");
        });

        modelBuilder.Entity<InstituteCourse>(entity =>
        {
            entity.HasKey(e => e.TypeId).HasName("PK__Institut__2C0005980253E10E");

            entity.ToTable("InstituteCourse");

            entity.Property(e => e.TypeId).HasColumnName("type_id");
            entity.Property(e => e.CourseLevel).HasColumnName("course_level");
            entity.Property(e => e.Duration).HasColumnName("duration");
            entity.Property(e => e.InstituteId).HasColumnName("institute_id");
            entity.Property(e => e.TypeName)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("type_name");

            entity.HasOne(d => d.Institute).WithMany(p => p.InstituteCourses)
                .HasForeignKey(d => d.InstituteId)
                .HasConstraintName("FK_InstituteCourse_Institute");
        });

        modelBuilder.Entity<InstituteTierBoost>(entity =>
        {
            entity.HasKey(e => e.InstituteTierId).HasName("PK__Institut__714B8D930F615A8B");

            entity.Property(e => e.InstituteTierId).HasColumnName("institute_tier_id");
            entity.Property(e => e.BoostPercentage).HasColumnName("boost_percentage");
            entity.Property(e => e.TierName)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("tier_name");
        });

        modelBuilder.Entity<Master>(entity =>
        {
            entity.HasKey(e => e.MasterId).HasName("PK__Master__DD557246EB1AF659");

            entity.ToTable("Master");

            entity.Property(e => e.MasterId)
                .ValueGeneratedNever()
                .HasColumnName("master_id");
            entity.Property(e => e.HandymanId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("handyman_id");
            entity.Property(e => e.MasterRating).HasColumnName("Master_rating");

            entity.HasOne(d => d.Handyman).WithMany(p => p.Masters)
                .HasForeignKey(d => d.HandymanId)
                .HasConstraintName("FK__Master__handyman__0B5CAFEA");
        });

        modelBuilder.Entity<Masterguide>(entity =>
        {
            entity.HasKey(e => e.MasterId).HasName("PK__MASTERGU__DD557246C9D211ED");

            entity.ToTable("MASTERGUIDE");

            entity.Property(e => e.MasterId).HasColumnName("master_id");
            entity.Property(e => e.HandymanId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("handyman_id");

            entity.HasOne(d => d.Handyman).WithMany(p => p.Masterguides)
                .HasForeignKey(d => d.HandymanId)
                .HasConstraintName("FK__MASTERGUI__handy__5441852A");
        });

        modelBuilder.Entity<MultipleRating>(entity =>
        {
            entity.HasKey(e => e.RatingId).HasName("PK__Multiple__D35B278B72A145BD");

            entity.ToTable("MultipleRating");

            entity.Property(e => e.RatingId).HasColumnName("rating_id");
            entity.Property(e => e.Communication).HasColumnName("communication");
            entity.Property(e => e.CustomerCommunication).HasColumnName("customer_communication");
            entity.Property(e => e.CustomerCooperation).HasColumnName("customer_cooperation");
            entity.Property(e => e.Professionalism).HasColumnName("professionalism");
            entity.Property(e => e.Punctuality).HasColumnName("punctuality");
            entity.Property(e => e.QualityOfWork).HasColumnName("quality_of_work");
            entity.Property(e => e.ReqId).HasColumnName("req_id");

            entity.HasOne(d => d.Req).WithMany(p => p.MultipleRatings)
                .HasForeignKey(d => d.ReqId)
                .HasConstraintName("FK_MultipleRating_Request");
        });

        modelBuilder.Entity<Rating>(entity =>
        {
            entity.HasKey(e => e.RatingId).HasName("PK__Rating__D35B278B5DF6E339");

            entity.ToTable("Rating");

            entity.Property(e => e.RatingId).HasColumnName("rating_id");
            entity.Property(e => e.CustomerRating).HasColumnName("customer_rating");
            entity.Property(e => e.HandymanRating).HasColumnName("handyman_rating");
            entity.Property(e => e.ReqId).HasColumnName("req_id");

            entity.HasOne(d => d.Req).WithMany(p => p.Ratings)
                .HasForeignKey(d => d.ReqId)
                .HasConstraintName("FK__Rating__req_id__29221CFB");
        });

        modelBuilder.Entity<RegisterStudent>(entity =>
        {
            entity.HasKey(e => e.StudentId).HasName("PK__Register__2A33069A4E548B13");

            entity.ToTable("Register_Student");

            entity.Property(e => e.StudentId).HasColumnName("student_id");
            entity.Property(e => e.Cnic)
                .HasMaxLength(15)
                .IsUnicode(false)
                .HasColumnName("cnic");
            entity.Property(e => e.CourseLevel).HasColumnName("course_level");
            entity.Property(e => e.Grade)
                .HasMaxLength(1)
                .IsUnicode(false)
                .IsFixedLength()
                .HasColumnName("grade");
            entity.Property(e => e.TypeId).HasColumnName("type_id");

            entity.HasOne(d => d.Type).WithMany(p => p.RegisterStudents)
                .HasForeignKey(d => d.TypeId)
                .HasConstraintName("FK__Register___type___1E6F845E");
        });

        modelBuilder.Entity<Report>(entity =>
        {
            entity.HasKey(e => e.ReportId).HasName("PK__report__779B7C58A33E8943");

            entity.ToTable("report");

            entity.Property(e => e.ReportId).HasColumnName("report_id");
            entity.Property(e => e.CustomerId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("customer_id");
            entity.Property(e => e.Description).IsUnicode(false);
            entity.Property(e => e.HandymanId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("handyman_id");
            entity.Property(e => e.Reason)
                .HasMaxLength(200)
                .IsUnicode(false)
                .HasColumnName("reason");
            entity.Property(e => e.ReqId).HasColumnName("req_id");

            entity.HasOne(d => d.Customer).WithMany(p => p.Reports)
                .HasForeignKey(d => d.CustomerId)
                .HasConstraintName("FK__report__customer__056ECC6A");

            entity.HasOne(d => d.Handyman).WithMany(p => p.Reports)
                .HasForeignKey(d => d.HandymanId)
                .HasConstraintName("FK__report__handyman__047AA831");

            entity.HasOne(d => d.Req).WithMany(p => p.Reports)
                .HasForeignKey(d => d.ReqId)
                .HasConstraintName("FK__report__req_id__038683F8");
        });

        modelBuilder.Entity<Request>(entity =>
        {
            entity.HasKey(e => e.ReqId).HasName("PK__Request__1513A6FBC34DDB69");

            entity.ToTable("Request");

            entity.Property(e => e.ReqId).HasColumnName("req_id");
            entity.Property(e => e.CustomerId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("customer_id");
            entity.Property(e => e.HandymanId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("handyman_id");
            entity.Property(e => e.Locationlat).HasColumnName("locationlat");
            entity.Property(e => e.Locationlong).HasColumnName("locationlong");
            entity.Property(e => e.ReqTime)
                .HasColumnType("datetime")
                .HasColumnName("req_time");
            entity.Property(e => e.RescheduleBy)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("reschedule_by");
            entity.Property(e => e.ServiceId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("service_id");
            entity.Property(e => e.Status)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("status");
            entity.Property(e => e.TotalHours).HasColumnName("total_hours");
            entity.Property(e => e.VisitingDate).HasColumnName("visiting_date");

            entity.HasOne(d => d.Customer).WithMany(p => p.Requests)
                .HasForeignKey(d => d.CustomerId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Request_Customer");

            entity.HasOne(d => d.Handyman).WithMany(p => p.Requests)
                .HasForeignKey(d => d.HandymanId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Request_Handyman");
        });

        modelBuilder.Entity<RequestDatum>(entity =>
        {
            entity.HasKey(e => e.RdId).HasName("PK__RequestD__D3D01ED2DEC2C627");

            entity.Property(e => e.RdId).HasColumnName("rd_id");
            entity.Property(e => e.DayId).HasColumnName("day_id");
            entity.Property(e => e.ReqId).HasColumnName("req_id");
            entity.Property(e => e.ServiceDate).HasColumnName("service_date");
            entity.Property(e => e.SlotId).HasColumnName("slot_id");

            entity.HasOne(d => d.Req).WithMany(p => p.RequestData)
                .HasForeignKey(d => d.ReqId)
                .HasConstraintName("FK_RequestData_Request");
        });

        modelBuilder.Entity<RequestSubService>(entity =>
        {
            entity.HasKey(e => e.RssId).HasName("PK__RequestS__CC50EA7A26E67CAD");

            entity.Property(e => e.RssId).HasColumnName("rss_id");
            entity.Property(e => e.OfferedPrice).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.ReqId).HasColumnName("req_id");
            entity.Property(e => e.RequestSubserviceprice).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.SubId).HasColumnName("sub_id");

            entity.HasOne(d => d.Req).WithMany(p => p.RequestSubServices)
                .HasForeignKey(d => d.ReqId)
                .HasConstraintName("FK_RequestSubServices_Request");

            entity.HasOne(d => d.Sub).WithMany(p => p.RequestSubServices)
                .HasForeignKey(d => d.SubId)
                .HasConstraintName("FK_RequestSubServices_SubService");
        });

        modelBuilder.Entity<ScheduleSlot>(entity =>
        {
            entity.HasKey(e => e.SlotId).HasName("PK__Schedule__971A01BB14221558");

            entity.Property(e => e.SlotId).HasColumnName("slot_id");
            entity.Property(e => e.SlotEnd)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("slot_end");
            entity.Property(e => e.SlotStart)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("slot_start");
        });

        modelBuilder.Entity<Service>(entity =>
        {
            entity.HasKey(e => e.ServiceId).HasName("PK__Service__3E0DB8AF3A4C984C");

            entity.ToTable("Service");

            entity.Property(e => e.ServiceId).HasColumnName("service_id");
            entity.Property(e => e.SImage).HasColumnName("s_image");
            entity.Property(e => e.ServiceIcon)
                .IsUnicode(false)
                .HasColumnName("service_icon");
            entity.Property(e => e.ServiceName)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("service_name");
        });

        modelBuilder.Entity<SessionEnrollment>(entity =>
        {
            entity.HasKey(e => e.EnrollmentId).HasName("PK__SessionE__6D24AA7AAAC849EF");

            entity.Property(e => e.EnrollmentId).HasColumnName("enrollment_id");
            entity.Property(e => e.EnrollmentDate)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("enrollment_date");
            entity.Property(e => e.HId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("h_id");
            entity.Property(e => e.SessionId).HasColumnName("session_id");

            entity.HasOne(d => d.HIdNavigation).WithMany(p => p.SessionEnrollments)
                .HasForeignKey(d => d.HId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SessionEnrollments_HandyMan");

            entity.HasOne(d => d.Session).WithMany(p => p.SessionEnrollments)
                .HasForeignKey(d => d.SessionId)
                .HasConstraintName("FK_SessionEnrollments_TrainingSession");
        });

        modelBuilder.Entity<SessionSkill>(entity =>
        {
            entity.HasKey(e => e.SessionSkillId).HasName("PK__SessionS__BBA600AEB49E9E6B");

            entity.Property(e => e.SessionSkillId).HasColumnName("session_skill_id");
            entity.Property(e => e.SessionId).HasColumnName("session_id");
            entity.Property(e => e.SubId).HasColumnName("sub_id");

            entity.HasOne(d => d.Session).WithMany(p => p.SessionSkills)
                .HasForeignKey(d => d.SessionId)
                .HasConstraintName("FK_SessionSkills_TrainingSession");

            entity.HasOne(d => d.Sub).WithMany(p => p.SessionSkills)
                .HasForeignKey(d => d.SubId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SessionSkills_SubServices");
        });

        modelBuilder.Entity<SubService>(entity =>
        {
            entity.HasKey(e => e.SubServiceId).HasName("PK__SubServi__0D5F888F56A75873");

            entity.ToTable("SubService");

            entity.Property(e => e.SubServiceId).HasColumnName("sub_service_id");
            entity.Property(e => e.BasePrice)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("base_price");
            entity.Property(e => e.ServiceId).HasColumnName("service_id");
            entity.Property(e => e.SubSImage).HasColumnName("sub_s_image");
            entity.Property(e => e.SubServiceName)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("sub_service_name");

            entity.HasOne(d => d.Service).WithMany(p => p.SubServices)
                .HasForeignKey(d => d.ServiceId)
                .HasConstraintName("FK__SubServic__servi__6B24EA82");
        });

        modelBuilder.Entity<SubserviceRating>(entity =>
        {
            entity.HasKey(e => e.SubserviceRatingId).HasName("PK__Subservi__91016BE739232212");

            entity.ToTable("SubserviceRating");

            entity.Property(e => e.SubserviceRatingId).HasColumnName("subservice_rating_id");
            entity.Property(e => e.Rating).HasColumnName("rating");
            entity.Property(e => e.RatingId).HasColumnName("rating_id");
            entity.Property(e => e.SubId).HasColumnName("sub_id");

            entity.HasOne(d => d.RatingNavigation).WithMany(p => p.SubserviceRatings)
                .HasForeignKey(d => d.RatingId)
                .HasConstraintName("FK_SubserviceRating_MultipleRating");

            entity.HasOne(d => d.Sub).WithMany(p => p.SubserviceRatings)
                .HasForeignKey(d => d.SubId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SubserviceRating_SubService");
        });

        modelBuilder.Entity<Training>(entity =>
        {
            entity.HasKey(e => e.TrainingId).HasName("PK__Training__training_id");

            entity.ToTable("Training");

            entity.Property(e => e.TrainingId)
                .ValueGeneratedOnAdd()
                .HasColumnName("training_id");
            entity.Property(e => e.HandymanId)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("handyman_id");
            entity.Property(e => e.MasterId).HasColumnName("master_id");
            entity.Property(e => e.ServiceId).HasColumnName("service_id");
            entity.Property(e => e.Status).HasColumnName("status");
        });

        modelBuilder.Entity<TrainingSession>(entity =>
        {
            entity.HasKey(e => e.SessionId).HasName("PK__Training__69B13FDCEFCA9615");

            entity.ToTable("TrainingSession");

            entity.Property(e => e.SessionId).HasColumnName("session_id");
            entity.Property(e => e.CreatedDate)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("created_date");
            entity.Property(e => e.EndDate).HasColumnName("end_date");
            entity.Property(e => e.MasterId).HasColumnName("master_id");
            entity.Property(e => e.SessionLatitude).HasColumnName("session_latitude");
            entity.Property(e => e.SessionLongitude).HasColumnName("session_longitude");
            entity.Property(e => e.SessionTitle)
                .HasMaxLength(200)
                .HasColumnName("session_title");
            entity.Property(e => e.StartDate).HasColumnName("start_date");
            entity.Property(e => e.Status)
                .HasMaxLength(50)
                .HasDefaultValue("pending")
                .HasColumnName("status");

            entity.HasOne(d => d.Master).WithMany(p => p.TrainingSessions)
                .HasForeignKey(d => d.MasterId)
                .HasConstraintName("FK_TrainingSession_Master");
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.UserId).HasName("PK__User__B9BE370F885BF92C");

            entity.ToTable("User");

            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.Cnic)
                .HasMaxLength(15)
                .IsUnicode(false)
                .HasColumnName("CNIC");
            entity.Property(e => e.ContactNo)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("contact_no");
            entity.Property(e => e.Email)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("email");
            entity.Property(e => e.Fname)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("fname");
            entity.Property(e => e.Lname)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("lname");
            entity.Property(e => e.Locationlat).HasColumnName("locationlat");
            entity.Property(e => e.Locationlong).HasColumnName("locationlong");
            entity.Property(e => e.Password)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("password");
            entity.Property(e => e.Role)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("role");
            entity.Property(e => e.Userimage)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("userimage");
        });

        modelBuilder.Entity<VisitingSlot>(entity =>
        {
            entity.HasKey(e => e.VisitingSlotId).HasName("PK__Visiting__85810195C9E43D1A");

            entity.Property(e => e.VisitingSlotId).HasColumnName("visiting_slot_id");
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("(getdate())")
                .HasColumnType("datetime")
                .HasColumnName("created_at");
            entity.Property(e => e.ReqId).HasColumnName("req_id");
            entity.Property(e => e.SlotId).HasColumnName("slot_id");

            entity.HasOne(d => d.Req).WithMany(p => p.VisitingSlots)
                .HasForeignKey(d => d.ReqId)
                .HasConstraintName("FK_VisitingSlots_Request");

            entity.HasOne(d => d.Slot).WithMany(p => p.VisitingSlots)
                .HasForeignKey(d => d.SlotId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_VisitingSlots_Slot");
        });

        modelBuilder.Entity<WorkingDay>(entity =>
        {
            entity.HasKey(e => e.DayId).HasName("PK__WorkingD__8B516ABBAB9A99EA");

            entity.ToTable("WorkingDAY");

            entity.Property(e => e.DayId).HasColumnName("day_id");
            entity.Property(e => e.DayName)
                .HasMaxLength(10)
                .IsUnicode(false)
                .HasColumnName("day_name");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
