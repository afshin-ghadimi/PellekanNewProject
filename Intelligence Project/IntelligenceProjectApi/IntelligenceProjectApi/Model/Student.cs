using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class Student
    {
        public int Id { get; set; }
        public bool IsActive { get; set; }
        public DateTime? EntryDate { get; set; }
        public DateTime? LastUpdate { get; set; }
        public int? CityId { get; set; }
        public string UserId { get; set; }
        public bool Gender { get; set; }
        public int? GradeId { get; set; }
        public DateTime? BirthDay { get; set; }
        public string AspNetRolesId { get; set; }
        public string ProfileId { get; set; }
        public string Name { get; set; }
        public string Family { get; set; }
        public int? Counter { get; set; }
        public string NationalCode { get; set; }

        public int? AreaCode { get; set; }

        public virtual City City { get; set; }
        public virtual Grade Grade { get; set; }
        public virtual AspNetUser User { get; set; }

    }
}
