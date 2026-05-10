using Newtonsoft.Json;

namespace IntelligenceProjectApi.Helper
{
    public class ConvertHelper
    {
        public static string GetNumberToEnglish(string strNumber)
        {
            return strNumber.Replace("۰", "0").Replace("۱", "1").Replace("۲", "2").Replace("۳", "3").Replace("۴", "4").Replace("۵", "5").Replace("۶", "6").Replace("۷", "7").Replace("v", "7").Replace("۸", "8").Replace("۹", "9");
        }
        public static string GetStringListToText(List<string> lstRequest)
        {
            string strText = "";
            foreach (var objItem in lstRequest)
            {
                strText = strText + objItem + Environment.NewLine;
            }
            return strText;
        }
        public static string GetJSONSerialize(object objSource)
        {
            return JsonConvert.SerializeObject(objSource);
        }

        public static T GetJSONDeserialize<T>(string strJSON)
        {
            return JsonConvert.DeserializeObject<T>(strJSON);
        }
        public static T GetConvertObjectToObject<T>(object objSource)
        {
            return GetJSONDeserialize<T>(GetJSONSerialize(objSource));
        }
        public static T GetStringToEnum<T>(string StrValue)
        {
            var EnmTemp = (T)Enum.Parse(typeof(T), StrValue);
            return EnmTemp;
        }
        public static string GetHardLevelText(int intHardLevel)
        {
            if (intHardLevel > 80)
            {
                return "دشوار";
            }
            else if (intHardLevel > 60)
            {
                return "نسبتا دشوار";
            }
            else if (intHardLevel > 40)
            {
                return "متوسط";
            }
            else if (intHardLevel > 25)
            {
                return "نسبتا ساده";
            }
            else
            {
                return "ساده";
            }
        }
    }
}
