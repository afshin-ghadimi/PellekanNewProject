namespace PellekanApiNewProject.Contracts.Payment;

public class StartPaymentRequest
{
    public int OrderId { get; set; }

    // Frontend URL to redirect the user back to after the gateway callback is processed.
    public string? ReturnUrl { get; set; }
}

