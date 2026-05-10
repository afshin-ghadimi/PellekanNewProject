namespace PellekanApiNewProject.Interfaces;

public interface IPaymentGateway
{
    Task<string> StartNormalSaleAsync(
        string corporationPin,
        decimal amount,
        string orderId,
        string callbackUrl,
        string? additionalData,
        string? originator,
        CancellationToken cancellationToken = default);

    Task<PaymentConfirmResult> ConfirmAsync(
        string corporationPin,
        string token,
        CancellationToken cancellationToken = default);
}

public class PaymentConfirmResult
{
    public int Status { get; set; }
    public string? CardNumberMasked { get; set; }
    public long Rrn { get; set; }
    public long AppToken { get; set; }
    public string? Token { get; set; }
}
