using System.Net.Http.Json;
using System.Text.Json;
using PellekanApiNewProject.Interfaces;

namespace PellekanApiNewProject.Services;

public class ShaparakPaymentGateway : IPaymentGateway
{
    private readonly HttpClient _httpClient;

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public ShaparakPaymentGateway(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<string> StartNormalSaleAsync(
        string corporationPin,
        decimal amount,
        string orderId,
        string callbackUrl,
        string? additionalData,
        string? originator,
        CancellationToken cancellationToken = default)
    {
        var payload = new
        {
            CorporationPin = corporationPin,
            Amount = amount,
            OrderId = orderId,
            CallBackUrl = callbackUrl,
            AdditionalData = additionalData,
            Originator = originator
        };

        using var response = await _httpClient.PostAsJsonAsync(
            "/mhipg/api/Payment/NormalSale",
            payload,
            JsonOptions,
            cancellationToken);

        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync(cancellationToken);
        using var document = JsonDocument.Parse(json);
        if (!document.RootElement.TryGetProperty("token", out var tokenElement))
        {
            throw new InvalidOperationException("Gateway response missing token.");
        }

        var token = tokenElement.GetString();
        if (string.IsNullOrWhiteSpace(token))
        {
            throw new InvalidOperationException("Gateway returned empty token.");
        }

        return token;
    }

    public async Task<PaymentConfirmResult> ConfirmAsync(
        string corporationPin,
        string token,
        CancellationToken cancellationToken = default)
    {
        var payload = new
        {
            CorporationPin = corporationPin,
            Token = token
        };

        using var response = await _httpClient.PostAsJsonAsync(
            "/mhipg/api/Payment/confirm",
            payload,
            JsonOptions,
            cancellationToken);

        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadAsStringAsync(cancellationToken);
        using var document = JsonDocument.Parse(json);
        var root = document.RootElement;

        var status = root.TryGetProperty("status", out var statusElement) && statusElement.TryGetInt32(out var value)
            ? value
            : int.MaxValue;
        var rrn = root.TryGetProperty("rrn", out var rrnElement) && rrnElement.TryGetInt64(out var rrnValue)
            ? rrnValue
            : 0;

        var cardNumberMasked = root.TryGetProperty("cardNumberMasked", out var cardElement)
            ? cardElement.GetString()
            : null;
        var appToken = root.TryGetProperty("appToken", out var appTokenElement) && appTokenElement.TryGetInt64(out var appTokenValue)
            ? appTokenValue
            : 0;
        var returnedToken = root.TryGetProperty("token", out var tokenElement)
            ? tokenElement.GetString()
            : null;

        return new PaymentConfirmResult
        {
            Status = status,
            CardNumberMasked = cardNumberMasked,
            Rrn = rrn,
            AppToken = appToken,
            Token = returnedToken
        };
    }
}
