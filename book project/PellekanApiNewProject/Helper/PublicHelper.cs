namespace PellekanApiNewProject.Helper
{
    public class PublicHelper
    {
        public static string strSMSAPIKey = "56626775446B44756333655538417942584F2B6568307657564F6D6E6648427956546274687952346264383D";
        public static string strZarinPalMerchantID = "3e72ac7f-4ad7-4a08-be25-613be463d14c";
        public static List<int> LstSMSErrorStatus = new List<int> { 6, 11, 13, 14, 100 };
        public static string strAPIJWTKey = "this is my custom Secret key for authnetication";


        public static string GetRandomPassword()
        {
            Random r = new Random();
            return r.Next(10000000, 99999999).ToString();
        }

        public static string GetParentIDFromHeader(IHttpContextAccessor objHttpContext)
        {
            if (objHttpContext.HttpContext.Request.Headers.TryGetValue("parentId", out var strParentID))
            {
                return strParentID;
            }
            else
            {
                return null;
            }
        }
      
        public static string GetZarinPalPayLink()
        {
            return "https://www.zarinpal.com/pg/StartPay/";
        }
        public static string GetZibalPayLink()
        {
            return "https://gateway.zibal.ir/start/";
        }
    }
}
