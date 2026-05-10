using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class AspNetRole
    {
        public AspNetRole()
        {
            Exams = new HashSet<Exam>();
            AspNetUserRoles = new HashSet<AspNetUserRole>();
        }

        public string Id { get; set; }

        [StringLength(256)]
        public string Name { get; set; }

        [StringLength(256)]
        public string NormalizedName { get; set; }

        public string ConcurrencyStamp { get; set; }

        public virtual ICollection<AspNetUserRole> AspNetUserRoles { get; set; }
        public virtual ICollection<Exam> Exams { get; set; }
    }
}
