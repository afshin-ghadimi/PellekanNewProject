using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class State
    {
        public int Id { get; set; }
        public string Title { get; set; }

        public virtual ICollection<City> Cities { get; set; }
    }
}
