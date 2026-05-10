using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.Model;
using PellekanApiNewProject.Contracts.Payment;
using PellekanApiNewProject.ViewModel;
using System.Security.Claims;

namespace PellekanApiNewProject.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PaymentController : ControllerBase
{
    private readonly IExamRepository _examRepository;
    private readonly PellekanDbContext _dbContext;
    private readonly IPaymentGateway _paymentGateway;
    private readonly IConfiguration _configuration;
    private readonly ILogger<PaymentController> _logger;

    public PaymentController(
        IExamRepository examRepository,
        PellekanDbContext dbContext,
        IPaymentGateway paymentGateway,
        IConfiguration configuration,
        ILogger<PaymentController> logger)
    {
        _examRepository = examRepository;
        _dbContext = dbContext;
        _paymentGateway = paymentGateway;
        _configuration = configuration;
        _logger = logger;
    }

    [HttpGet(nameof(GetPackageItemsList))]
    public async Task<APIResult<List<GetPackageItemsListItem>>> GetPackageItemsList(
        [FromQuery] int gradeId,
        [FromQuery] int courseId,
        [FromQuery] int examId,
        CancellationToken cancellationToken)
    {
        var result = new APIResult<List<GetPackageItemsListItem>>
        {
            Data = new List<GetPackageItemsListItem>()
        };

        if (gradeId <= 0 || courseId <= 0 || examId < 0)
        {
            result.Status = StatusCodes.Status400BadRequest;
            result.Message = "پارامترهای ورودی معتبر نیست.";
            return result;
        }

        var userId = await ResolveCurrentUserIdAsync(cancellationToken);
        if (string.IsNullOrWhiteSpace(userId))
        {
            result.Status = StatusCodes.Status401Unauthorized;
            result.Message = "خطای احراز هویت کاربر.";
            return result;
        }

        result.Data = await _examRepository.GetPackageItemsListAsync(
            userId,
            gradeId,
            courseId,
            examId,
            cancellationToken);
        result.Status = StatusCodes.Status200OK;
        return result;
    }

    [HttpPost(nameof(CreateOrder))]
    public async Task<APIResult<CreateOrderResponse>> CreateOrder(
        [FromBody] CreateOrderRequest request,
        CancellationToken cancellationToken)
    {
        var result = new APIResult<CreateOrderResponse>
        {
            Data = new CreateOrderResponse()
        };

        if (request.GradeId <= 0 || request.CourseId <= 0 || request.ExamId < 0 || request.PackageId <= 0)
        {
            result.Status = StatusCodes.Status400BadRequest;
            result.Message = "پارامترهای ورودی معتبر نیست.";
            return result;
        }

        var userId = await ResolveCurrentUserIdAsync(cancellationToken);
        if (string.IsNullOrWhiteSpace(userId))
        {
            result.Status = StatusCodes.Status401Unauthorized;
            result.Message = "خطای احراز هویت کاربر.";
            return result;
        }

        // Resolve user exists (and optionally originator fields later).
        var user = await _dbContext.AspNetUsers
            .AsNoTracking()
            .Where(x => x.Id == userId)
            .Select(x => new { x.Id })
            .FirstOrDefaultAsync(cancellationToken);
        if (user is null)
        {
            result.Status = StatusCodes.Status401Unauthorized;
            result.Message = "کاربر یافت نشد.";
            return result;
        }

        // Pick the exact PackageItems row.
        var packageItemsQuery = _dbContext.PackageItems
            .AsNoTracking()
            .Where(pit =>
                pit.GradeId == request.GradeId &&
                pit.CourseID == request.CourseId &&
                EF.Property<int?>(pit, "PackageId") == request.PackageId);

        if (request.PackageItemId is not null && request.PackageItemId > 0)
        {
            packageItemsQuery = packageItemsQuery.Where(pit => pit.Id == request.PackageItemId.Value);
        }
        else if (request.ExamId > 0)
        {
            // Prefer exam-specific row when available.
            packageItemsQuery = packageItemsQuery
                .Where(pit => pit.ExamId == request.ExamId || pit.ExamId == null)
                .OrderByDescending(pit => pit.ExamId == request.ExamId);
        }
        else
        {
            packageItemsQuery = packageItemsQuery.Where(pit => pit.ExamId == null);
        }

        var packageItem = await packageItemsQuery.FirstOrDefaultAsync(cancellationToken);
        if (packageItem is null)
        {
            result.Status = StatusCodes.Status404NotFound;
            result.Message = "پکیج مورد نظر یافت نشد.";
            return result;
        }

        var package = await _dbContext.Packages
            .AsNoTracking()
            .Where(x => x.Id == request.PackageId)
            .Select(x => new { x.Id, x.Title, x.Price })
            .FirstOrDefaultAsync(cancellationToken);

        var finalAmount = (decimal?)(packageItem.FinalPrice) ?? package?.Price ?? 0m;
        if (finalAmount <= 0)
        {
            result.Status = StatusCodes.Status400BadRequest;
            result.Message = "مبلغ پکیج معتبر نیست.";
            return result;
        }

        var now = DateTime.UtcNow;
        var endDate = ResolvePackageEndDate(now, package?.Title);

        var order = new Order
        {
            InsertDate = now,
            UserId = user.Id,
            ItemCount = 1,
            DiscountValue = packageItem.Discount,
            FinalAmount = finalAmount,
            Status = 0,
            OrderSourceId = 0,
            RegistrantUserId = user.Id,
            DiscountId = null
        };
        _dbContext.Orders.Add(order);
        await _dbContext.SaveChangesAsync(cancellationToken);

        var detail = new OrderDetail
        {
            OrderId = order.Id,
            PackageItemId = packageItem.Id,
            ActualAmount = finalAmount,
            Discount = packageItem.Discount,
            StartDate = now,
            EndDate = endDate,
            FinalAmount = finalAmount,
        };
        _dbContext.Entry(detail).Property("PackageId").CurrentValue = request.PackageId;
        _dbContext.OrderDetails.Add(detail);
        await _dbContext.SaveChangesAsync(cancellationToken);

        result.Data.OrderId = order.Id;
        result.Data.FinalAmount = finalAmount;
        result.Status = StatusCodes.Status200OK;
        result.Message = "با موفقیت انجام شد";
        return result;
    }

    [HttpPost(nameof(StartPayment))]
    public async Task<APIResult<StartPaymentResponse>> StartPayment(
        [FromBody] StartPaymentRequest request,
        CancellationToken cancellationToken)
    {
        var result = new APIResult<StartPaymentResponse>
        {
            Data = new StartPaymentResponse()
        };

        if (request.OrderId <= 0)
        {
            result.Status = StatusCodes.Status400BadRequest;
            result.Message = "orderId معتبر نیست.";
            return result;
        }

        var corporationPin = _configuration["PaymentGateway:CorporationPin"]?.Trim();
        if (string.IsNullOrWhiteSpace(corporationPin))
        {
            result.Status = StatusCodes.Status503ServiceUnavailable;
            result.Message = "تنظیمات درگاه پرداخت (CorporationPin) مقداردهی نشده است.";
            return result;
        }

        var currentUserId = await ResolveCurrentUserIdAsync(cancellationToken);
        if (string.IsNullOrWhiteSpace(currentUserId))
        {
            result.Status = StatusCodes.Status401Unauthorized;
            result.Message = "خطای احراز هویت کاربر.";
            return result;
        }

        var user = await _dbContext.AspNetUsers
            .AsNoTracking()
            .Where(x => x.Id == currentUserId)
            .Select(x => new { x.Id, x.UserName, x.PhoneNumber, x.Email })
            .FirstOrDefaultAsync(cancellationToken);
        if (user is null)
        {
            result.Status = StatusCodes.Status401Unauthorized;
            result.Message = "کاربر یافت نشد.";
            return result;
        }

        var order = await _dbContext.Orders
            .FirstOrDefaultAsync(x => x.Id == request.OrderId, cancellationToken);
        if (order is null)
        {
            result.Status = StatusCodes.Status404NotFound;
            result.Message = "سفارش یافت نشد.";
            return result;
        }

        if (!string.Equals(order.UserId, user.Id, StringComparison.OrdinalIgnoreCase))
        {
            result.Status = StatusCodes.Status403Forbidden;
            result.Message = "این سفارش متعلق به شما نیست.";
            return result;
        }

        if (order.FinalAmount is null || order.FinalAmount <= 0)
        {
            result.Status = StatusCodes.Status400BadRequest;
            result.Message = "مبلغ سفارش معتبر نیست.";
            return result;
        }

        var tax = 0m;
        var amount = order.FinalAmount.Value + tax;

        var payment = new Payment
        {
            UserId = user.Id,
            Amount = order.FinalAmount.Value,
            Tax = tax,
            FinalAmount = amount,
            Description = "خرید پکیج پلکان",
            InsertDate = DateTime.UtcNow,
            Status = 0,
            Authority = string.Empty
        };
        _dbContext.Payments.Add(payment);
        await _dbContext.SaveChangesAsync(cancellationToken);

        // Keep a record so we can find the order for this payment during callback.
        _dbContext.UserTransactions.Add(new UserTransaction
        {
            PaymentId = payment.Id,
            OrderId = order.Id,
            UserId = user.Id,
            Amount = -amount,
            InsertDate = DateTime.UtcNow,
            Status = 0,
            Type = null,
            Descripotion = "BankWaiting"
        });
        await _dbContext.SaveChangesAsync(cancellationToken);

        var normalizedReturnUrl = NormalizeReturnUrl(request.ReturnUrl, _configuration);

        // Build a callback URL that lands on this API (gateway will redirect user's browser here).
        var callbackUrl = Url.Action(
            nameof(VerifyPayment),
            "Payment",
            new { url = normalizedReturnUrl, id = payment.Id },
            Request.Scheme);

        if (string.IsNullOrWhiteSpace(callbackUrl))
        {
            result.Status = StatusCodes.Status500InternalServerError;
            result.Message = "ساخت callbackUrl ناموفق بود.";
            return result;
        }

        var originator = user.UserName ?? user.PhoneNumber ?? user.Email ?? user.Id;

        try
        {
            var token = await _paymentGateway.StartNormalSaleAsync(
                corporationPin,
                amount,
                payment.Id.ToString(),
                callbackUrl,
                additionalData: order.Id.ToString(),
                originator: originator,
                cancellationToken: cancellationToken);

            payment.Authority = token;
            _dbContext.Payments.Update(payment);
            await _dbContext.SaveChangesAsync(cancellationToken);

            var gatewayBase =
                _configuration["PaymentGateway:GatewayBaseUrl"]?.Trim().TrimEnd('/') ??
                "https://pna.shaparak.ir/mhui/home/index";

            result.Data.PaymentId = payment.Id;
            result.Data.GatewayUrl = $"{gatewayBase}/{token}";
            result.Status = StatusCodes.Status200OK;
            result.Message = "با موفقیت انجام شد";
            return result;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error while starting payment for order {OrderId} payment {PaymentId}", order.Id, payment.Id);
            result.Status = StatusCodes.Status502BadGateway;
            result.Message = "خطا در ارتباط با درگاه پرداخت.";
            return result;
        }
    }

    [HttpGet(nameof(VerifyPayment))]
    [AllowAnonymous]
    public async Task<IActionResult> VerifyPayment(
        [FromQuery] string? url,
        [FromQuery] int id,
        CancellationToken cancellationToken)
    {
        if (id <= 0)
        {
            return BadRequest("Invalid payment id.");
        }

        var payment = await _dbContext.Payments.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (payment is null)
        {
            return NotFound("Payment not found.");
        }

        // If gateway sent a token and we don't have one, store it (best-effort).
        var token = Request.Query["token"].ToString();
        if (!string.IsNullOrWhiteSpace(token) && string.IsNullOrWhiteSpace(payment.Authority))
        {
            payment.Authority = token.Trim();
            _dbContext.Payments.Update(payment);
            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        var corporationPin = _configuration["PaymentGateway:CorporationPin"]?.Trim();
        if (string.IsNullOrWhiteSpace(corporationPin))
        {
            return BadRequest("Gateway config missing CorporationPin.");
        }

        PaymentConfirmResult confirm;
        try
        {
            confirm = await _paymentGateway.ConfirmAsync(corporationPin, payment.Authority, cancellationToken);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error confirming payment {PaymentId}", id);
            return Redirect(BuildReturnUrl(url, id, isSuccess: false, rrn: 0, card: null, statusCode: "confirm_error"));
        }

        if (confirm.Status == 0)
        {
            payment.PayDate = DateTime.UtcNow;
            payment.ErjaCode = confirm.Rrn;
            if (!string.IsNullOrWhiteSpace(confirm.CardNumberMasked))
            {
                payment.Description = $"{payment.Description} *** {confirm.CardNumberMasked}";
            }
            payment.Status = 1;
            _dbContext.Payments.Update(payment);

            var tx = await _dbContext.UserTransactions
                .FirstOrDefaultAsync(x => x.PaymentId == payment.Id, cancellationToken);
            if (tx is not null)
            {
                tx.Status = 1;
                _dbContext.UserTransactions.Update(tx);

                if (tx.OrderId is not null)
                {
                    var order = await _dbContext.Orders.FirstOrDefaultAsync(x => x.Id == tx.OrderId.Value, cancellationToken);
                    if (order is not null)
                    {
                        order.Status = 1;
                        _dbContext.Orders.Update(order);
                    }
                }
            }

            await _dbContext.SaveChangesAsync(cancellationToken);
            return Redirect(BuildReturnUrl(url, id, isSuccess: true, rrn: confirm.Rrn, card: confirm.CardNumberMasked, statusCode: "0"));
        }

        payment.Status = 2;
        _dbContext.Payments.Update(payment);
        await _dbContext.SaveChangesAsync(cancellationToken);
        return Redirect(BuildReturnUrl(url, id, isSuccess: false, rrn: confirm.Rrn, card: confirm.CardNumberMasked, statusCode: confirm.Status.ToString()));
    }

    private static string NormalizeReturnUrl(string? url, IConfiguration configuration)
    {
        if (string.IsNullOrWhiteSpace(url))
        {
            return "/";
        }

        var trimmed = url.Trim();
        if (trimmed.StartsWith("/", StringComparison.Ordinal))
        {
            return trimmed;
        }

        if (!Uri.TryCreate(trimmed, UriKind.Absolute, out _))
        {
            return "/";
        }

        var allowedPrefixes = configuration.GetSection("PaymentGateway:AllowedReturnUrlPrefixes").Get<string[]>() ?? Array.Empty<string>();
        return allowedPrefixes.Any(prefix =>
            !string.IsNullOrWhiteSpace(prefix) &&
            trimmed.StartsWith(prefix.Trim(), StringComparison.OrdinalIgnoreCase))
            ? trimmed
            : "/";
    }

    private string BuildReturnUrl(string? url, int paymentId, bool isSuccess, long rrn, string? card, string statusCode)
    {
        var returnUrl = NormalizeReturnUrl(url, _configuration);
        var separator = returnUrl.Contains('?', StringComparison.Ordinal) ? "&" : "?";

        var redirectUrl =
            $"{returnUrl}{separator}paymentId={paymentId}&status={(isSuccess ? "ok" : "nko")}&statusCode={Uri.EscapeDataString(statusCode)}";

        if (rrn > 0)
        {
            redirectUrl += $"&rrn={rrn}";
        }

        if (!string.IsNullOrWhiteSpace(card))
        {
            redirectUrl += $"&card={Uri.EscapeDataString(card)}";
        }

        return redirectUrl;
    }

    private static DateTime ResolvePackageEndDate(DateTime startDateUtc, string? packageTitle)
    {
        if (string.IsNullOrWhiteSpace(packageTitle))
        {
            return startDateUtc.AddYears(1);
        }

        var title = packageTitle.Trim();

        if (title.Contains("سه", StringComparison.OrdinalIgnoreCase) && title.Contains("ماه", StringComparison.OrdinalIgnoreCase))
        {
            return startDateUtc.AddMonths(3);
        }

        if (title.Contains("شش", StringComparison.OrdinalIgnoreCase) && title.Contains("ماه", StringComparison.OrdinalIgnoreCase))
        {
            return startDateUtc.AddMonths(6);
        }

        if ((title.Contains("یک", StringComparison.OrdinalIgnoreCase) || title.Contains("۱", StringComparison.OrdinalIgnoreCase)) &&
            title.Contains("ماه", StringComparison.OrdinalIgnoreCase))
        {
            return startDateUtc.AddMonths(1);
        }

        if (title.Contains("سال", StringComparison.OrdinalIgnoreCase))
        {
            return startDateUtc.AddYears(1);
        }

        return startDateUtc.AddYears(1);
    }

    private async Task<string?> ResolveCurrentUserIdAsync(CancellationToken cancellationToken)
    {
        var user = HttpContext.User;
        var raw = user.FindFirst(ClaimTypes.NameIdentifier)?.Value?.Trim();
        if (string.IsNullOrWhiteSpace(raw))
        {
            raw = user.FindFirst(ClaimTypes.Name)?.Value?.Trim();
        }
        if (string.IsNullOrWhiteSpace(raw))
        {
            return null;
        }

        // If raw is an AspNetUsers.Id, return it.
        var direct = await _dbContext.AspNetUsers
            .Where(x => x.Id == raw)
            .Select(x => x.Id)
            .FirstOrDefaultAsync(cancellationToken);
        if (!string.IsNullOrWhiteSpace(direct))
        {
            return direct;
        }

        var normalized = raw.ToUpperInvariant();
        var mapped = await _dbContext.AspNetUsers
            .Where(x =>
                x.UserName == raw ||
                x.NormalizedUserName == normalized ||
                x.Email == raw ||
                x.PhoneNumber == raw)
            .Select(x => x.Id)
            .FirstOrDefaultAsync(cancellationToken);
        return string.IsNullOrWhiteSpace(mapped) ? null : mapped;
    }
}
