using IntelligenceProjectApi.ViewModel;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Interfaces;

public interface IConfig
    {
        public AppConfigViewModel GetConfig();
    }

