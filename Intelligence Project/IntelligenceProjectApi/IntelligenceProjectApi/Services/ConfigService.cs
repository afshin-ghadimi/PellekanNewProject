
using Microsoft.Extensions.Configuration;
using IntelligenceProjectApi.Helper;
using IntelligenceProjectApi.Interfaces;
using IntelligenceProjectApi.ViewModel;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Services
{
    public class ConfigService: IConfig
    {
        private AppConfigViewModel objAppConfigLocal;
        public AppConfigViewModel GetConfig()
        {
            if (objAppConfigLocal == null)
            {
                using (StreamReader objStreamReader = new StreamReader("appsettings.json"))
                {
                    string strJSON = objStreamReader.ReadToEnd();
                    objAppConfigLocal = ConvertHelper.GetJSONDeserialize<AppConfigViewModel>(strJSON);
                }
            }
            return objAppConfigLocal;
        }
    }
}
