using System.ComponentModel;
using System.Data;
using System.Reflection;
using static IntelligenceProjectApi.Helper.EnumHelper;

namespace IntelligenceProjectApi.Helper
{
    public static class ExtensionHelper
    {

        public static string GetPersianDate(this DateTime DatSource, EnmPersianFormat EnmFormat)
        {
            if (DatSource.Year < 1950 || DatSource.Year > 2100)
            {
                return "-";
            }
            System.Globalization.PersianCalendar DatPersian = new System.Globalization.PersianCalendar();
            string strYear = DatPersian.GetYear(DatSource).ToString("00");
            string strMonth = DatPersian.GetMonth(DatSource).ToString("00");
            string strDay = DatPersian.GetDayOfMonth(DatSource).ToString("00");
            string strHour = DatSource.TimeOfDay.Hours.ToString("00");
            string strMin = DatSource.TimeOfDay.Minutes.ToString("00");
            string strSec = DatSource.TimeOfDay.Seconds.ToString("00");
            string strPersia = "";
            switch (EnmFormat)
            {
                case EnmPersianFormat.YYYYMMDDHHMMSS:
                    strPersia = strYear + "/" + strMonth + "/" + strDay + " " + strHour + ":" + strMin + ":" + strSec;
                    break;
                case EnmPersianFormat.YYYYMMDDHHMM:
                    strPersia = strYear + "/" + strMonth + "/" + strDay + " " + strHour + ":" + strMin;
                    break;
                case EnmPersianFormat.YYYYMMDD:
                    strPersia = strYear + "/" + strMonth + "/" + strDay;
                    break;
                case EnmPersianFormat.YYYYMM:
                    strPersia = strYear + "/" + strMonth;
                    break;
                case EnmPersianFormat.YYYY:
                    strPersia = strYear;
                    break;
                case EnmPersianFormat.MM:
                    strPersia = strMonth;
                    break;
                case EnmPersianFormat.DD:
                    strPersia = strDay;
                    break;
                case EnmPersianFormat.HHMM:
                    strPersia = strHour + ":" + strMin;
                    break;
                case EnmPersianFormat.HHMMSS:
                    strPersia = strHour + ":" + strMin + ":" + strSec;
                    break;
                default:
                    strPersia = "";
                    break;
            }
            return strPersia;
        }
        public static string GetIDString(this Enum enmTemp)
        {
            return enmTemp.GetHashCode().ToString();
        }
        public static DateTime? GetStartOfDay(this DateTime? datRequest)
        {

            datRequest = new DateTime(datRequest.Value.Year,
                        datRequest.Value.Month,
                        datRequest.Value.Day,
                        0,
                        0,
                        0);
            return datRequest;
        }
        public static DateTime? GetEndOfDay(this DateTime? datRequest)
        {

            datRequest = new DateTime(datRequest.Value.Year,
                        datRequest.Value.Month,
                        datRequest.Value.Day,
                        23,
                        59,
                        59);
            return datRequest;
        }
        public static string GetFullExecptionString(this Exception objException, bool blnInner = false)
        {
            string strError = objException?.Message ?? "";
            if (blnInner)
            {
                strError = "InnerException : " + strError;
            }
            else
            {
                strError = "MainException : " + strError;
            }
            if (objException.InnerException != null)
            {
                strError = strError + Environment.NewLine + GetFullExecptionString(objException.InnerException, true);
            }
            return strError;
        }
        public static string GetLineFromException(this Exception ObjException)
        {
            try
            {
                List<string> LstStack = ObjException.StackTrace.Trim().Split(" at ").ToList();
                string StrLine = LstStack.Skip(0).First().Trim().Split("\\").Last();
                return StrLine;
            }
            catch (Exception)
            {
                return "";
            }
        }
        public static string GetConvertSpace(this string strSource)
        {
            return System.Text.RegularExpressions.Regex.Replace(strSource, "\u0020", "\u2009");
        }
        public static string GetDescription(this Enum enmTarget)
        {
            FieldInfo objFieldInfo = enmTarget.GetType().GetField(enmTarget.ToString());
            object[] lstAttribute = objFieldInfo.GetCustomAttributes(typeof(DescriptionAttribute), true);
            if (lstAttribute.Length > 0)
            {
                return ((DescriptionAttribute)lstAttribute[0]).Description;
            }
            return string.Empty;
        }

        public static DataTable ToDataTable(this List<int> ids)
        {
            var table = new DataTable();
            table.Columns.Add("ID", typeof(int));

            foreach (var id in ids)
            {
                table.Rows.Add(id);
            }

            return table;
        }
    }
}
