using PellekanApiNewProject.ViewModel;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace PellekanApiNewProject.Interfaces;

public interface IConfig
    {
        public AppConfigViewModel GetConfig();
    }

