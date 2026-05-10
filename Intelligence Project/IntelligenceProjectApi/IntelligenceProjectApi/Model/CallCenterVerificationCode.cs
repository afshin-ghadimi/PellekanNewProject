using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class CallCenterVerificationCode
    {
        public int Id { get; set; }
        public string Userid { get; set; }
        public string VerficationCode { get; set; }
    }
}
