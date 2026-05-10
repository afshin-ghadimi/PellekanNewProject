using Microsoft.AspNetCore.Identity;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.ViewModel;
using System.Security.Claims;

namespace PellekanApiNewProject.Services
{
    public class LoginUserInfoService : ILoginUserInfo
    {
   private ApplicationUserModel objApplicationUserPV;
    private readonly IHttpContextAccessor objHttpContext;
    private readonly UserManager<ApplicationUserModel> objUserManagerPV;
    public LoginUserInfoService(IHttpContextAccessor objHttpContext,
        UserManager<ApplicationUserModel> objUserManager)
    {
        this.objHttpContext = objHttpContext;
        this.objUserManagerPV = objUserManager;
    }
    public UserManager<ApplicationUserModel> objUserManager
    {
        get
        {
            return objUserManagerPV;
        }
    }
    public ApplicationUserModel objApplicationUser
    {
        get
        {
            if (objApplicationUserPV == null)
            {
                var strUserName = objHttpContext.HttpContext.User.FindFirst(ClaimTypes.NameIdentifier).Value;
                objApplicationUserPV = objUserManagerPV.FindByNameAsync(strUserName).Result;
            }
            return objApplicationUserPV;
        }
    }
   
    public string Mobile
    {
        get
        {
            return objHttpContext.HttpContext.User.FindFirst(ClaimTypes.NameIdentifier).Value;
        }
    }
    public string HttpOrigin
    {
        get
        {
            return objHttpContext.HttpContext.Request.Headers["Origin"];
        }
    }
}
}