using Twilio;
using Twilio.Rest.Api.V2010.Account;
using Twilio.Types;
using PepRetail.API.Data;
using PepRetail.API.Models;
using MongoDB.Driver;

namespace PepRetail.API.Services;

public interface INotificationService
{
    Task<Dictionary<string, object>> SendNotificationAsync(string to, string title, string message, Dictionary<string, object>? data = null);
    Task<Dictionary<string, object>> SendLowStockAlertAsync();
    Task<Dictionary<string, object>> SendCustomMessageAsync(string phoneNumber, string message);
}

public class TwilioWhatsAppService : INotificationService
{
    private readonly IConfiguration _configuration;
    private readonly IMongoCollection<NotificationLog> _notificationLogs;
    private readonly ILogger<TwilioWhatsAppService> _logger;
    private readonly string _fromNumber;
    private readonly string _mode;

    public TwilioWhatsAppService(
        IConfiguration configuration,
        MongoDbService mongoDb,
        ILogger<TwilioWhatsAppService> logger)
    {
        _configuration = configuration;
        _notificationLogs = mongoDb.GetCollection<NotificationLog>("notificationlogs");
        _logger = logger;
        _fromNumber = configuration["Twilio:WhatsAppNumber"] ?? "whatsapp:+14155238886";
        _mode = configuration["WhatsAppMode"] ?? "mock";

        // Initialize Twilio only if in twilio mode
        if (_mode == "twilio")
        {
            var accountSid = configuration["Twilio:AccountSid"];
            var authToken = configuration["Twilio:AuthToken"];
            
            if (!string.IsNullOrEmpty(accountSid) && !string.IsNullOrEmpty(authToken))
            {
                TwilioClient.Init(accountSid, authToken);
                _logger.LogInformation("Twilio WhatsApp Service initialized");
            }
        }
        else
        {
            _logger.LogInformation("Mock WhatsApp Service initialized (Mode: {Mode})", _mode);
        }
    }

    public async Task<Dictionary<string, object>> SendNotificationAsync(string to, string title, string message, Dictionary<string, object>? data = null)
    {
        var validatedPhone = ValidatePhoneNumber(to);
        var fullMessage = $"*{title}*\n\n{message}";

        var notificationLog = new NotificationLog
        {
            Type = data?.ContainsKey("type") == true ? data["type"].ToString() ?? "custom" : "custom",
            Recipient = validatedPhone,
            Title = title,
            Message = message,
            Platform = _mode == "twilio" ? "whatsapp" : "mock",
            Status = "pending",
            CreatedAt = DateTime.UtcNow
        };

        if (_mode == "twilio")
        {
            try
            {
                var messageResource = await MessageResource.CreateAsync(
                    from: new PhoneNumber(_fromNumber),
                    to: new PhoneNumber(validatedPhone),
                    body: fullMessage
                );

                notificationLog.Status = messageResource.Status.ToString();
                notificationLog.TrackingId = messageResource.Sid;
                await _notificationLogs.InsertOneAsync(notificationLog);

                _logger.LogInformation("WhatsApp message sent: {Sid}", messageResource.Sid);

                return new Dictionary<string, object>
                {
                    { "success", true },
                    { "trackingId", messageResource.Sid },
                    { "status", messageResource.Status.ToString() },
                    { "message", "WhatsApp message sent via Twilio" }
                };
            }
            catch (Exception ex)
            {
                notificationLog.Status = "failed";
                notificationLog.Error = ex.Message;
                await _notificationLogs.InsertOneAsync(notificationLog);

                _logger.LogError(ex, "Failed to send WhatsApp message");
                
                return new Dictionary<string, object>
                {
                    { "success", false },
                    { "error", ex.Message }
                };
            }
        }
        else
        {
            // Mock mode
            notificationLog.Status = "sent";
            notificationLog.TrackingId = $"MOCK-{Guid.NewGuid().ToString()[..8]}";
            await _notificationLogs.InsertOneAsync(notificationLog);

            _logger.LogInformation("📱 MOCK WhatsApp: To {To}, Title: {Title}", validatedPhone, title);

            return new Dictionary<string, object>
            {
                { "success", true },
                { "trackingId", notificationLog.TrackingId },
                { "status", "sent" },
                { "message", "Message logged (mock mode)" }
            };
        }
    }

    public async Task<Dictionary<string, object>> SendLowStockAlertAsync()
    {
        var productService = GetRequiredService<IProductService>();
        var lowStockProducts = await productService.GetLowStockProductsAsync();

        if (lowStockProducts.Count == 0)
        {
            return new Dictionary<string, object>
            {
                { "success", true },
                { "message", "No low stock products" },
                { "lowStockCount", 0 }
            };
        }

        var message = $"{lowStockProducts.Count} product(s) below threshold:\n\n";
        for (int i = 0; i < lowStockProducts.Count && i < 5; i++)
        {
            var p = lowStockProducts[i];
            message += $"{i + 1}. {p.Name}\n   Stock: {p.Stock}\n   SKU: {p.SKU}\n\n";
        }

        var adminPhone = _configuration["AdminPhoneNumbers"] ?? "+918978018084";
        var result = await SendNotificationAsync(
            adminPhone,
            "📊 Daily Stock Summary",
            message,
            new Dictionary<string, object> { { "type", "low_stock" } }
        );

        result["lowStockCount"] = lowStockProducts.Count;
        return result;
    }

    public async Task<Dictionary<string, object>> SendCustomMessageAsync(string phoneNumber, string message)
    {
        return await SendNotificationAsync(phoneNumber, "PEP Retail - WhatsApp", message);
    }

    private string ValidatePhoneNumber(string phoneNumber)
    {
        phoneNumber = phoneNumber.Trim();
        
        if (phoneNumber.StartsWith("whatsapp:"))
        {
            return phoneNumber;
        }

        if (!phoneNumber.StartsWith("+"))
        {
            phoneNumber = "+" + phoneNumber;
        }

        return $"whatsapp:{phoneNumber}";
    }

    private T GetRequiredService<T>() where T : notnull
    {
        // This is a workaround - in real implementation, inject IServiceProvider
        throw new NotImplementedException("Service resolution needs IServiceProvider injection");
    }
}
