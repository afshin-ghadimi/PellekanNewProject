using Microsoft.AspNetCore.Identity;
using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Interfaces
{
    public class ILoginUserInfo
    {
        public UserManager<ApplicationUserModel> objUserManager { get; }
        public ApplicationUserModel? objApplicationUser { get; }
        public string Mobile { get; }
        public string HttpOrigin { get; }
    }
}
