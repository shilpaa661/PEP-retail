using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using PepRetail.API.Data;
using PepRetail.API.Models;
using PepRetail.API.Services;

namespace PepRetail.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AdminController : ControllerBase
{
    private readonly IOrderService _orderService;
    private readonly IProductService _productService;
    private readonly ICustomerService _customerService;
    private readonly INotificationService _notificationService;
    private readonly IMongoCollection<NotificationLog> _notificationLogs;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AdminController> _logger;

    public AdminController(
        IOrderService orderService,
        IProductService productService,
        ICustomerService customerService,
        INotificationService notificationService,
        MongoDbService mongoDb,
        IConfiguration configuration,
        ILogger<AdminController> logger)
    {
        _orderService = orderService;
        _productService = productService;
        _customerService = customerService;
        _notificationService = notificationService;
        _notificationLogs = mongoDb.GetCollection<NotificationLog>("notificationlogs");
        _configuration = configuration;
        _logger = logger;
    }

    [HttpGet("stats")]
    public async Task<ActionResult> GetStats()
    {
        try
        {
            var orderStats = await _orderService.GetStatsAsync();
            var lowStockProducts = await _productService.GetLowStockProductsAsync();

            return Ok(new
            {
                orders = orderStats,
                lowStockCount = lowStockProducts.Count
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting admin stats");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpGet("customers")]
    public async Task<ActionResult> GetCustomers([FromQuery] int page = 1, [FromQuery] int limit = 20)
    {
        try
        {
            var customers = await _customerService.GetAllAsync(page, limit);
            return Ok(customers);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting customers");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpGet("notifications")]
    public async Task<ActionResult> GetNotifications([FromQuery] int limit = 10)
    {
        try
        {
            var notifications = await _notificationLogs.Find(_ => true)
                .SortByDescending(n => n.CreatedAt)
                .Limit(limit)
                .ToListAsync();

            var total = await _notificationLogs.CountDocumentsAsync(_ => true);
            var sent = await _notificationLogs.CountDocumentsAsync(n => n.Status == "sent" || n.Status == "queued");
            var pending = await _notificationLogs.CountDocumentsAsync(n => n.Status == "pending");
            var failed = await _notificationLogs.CountDocumentsAsync(n => n.Status == "failed");

            return Ok(new
            {
                notifications,
                stats = new
                {
                    total,
                    sent,
                    pending,
                    failed
                }
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting notifications");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpPost("notifications/low-stock")]
    public async Task<ActionResult> SendLowStockNotifications()
    {
        try
        {
            var result = await _notificationService.SendLowStockAlertAsync();

            _logger.LogInformation("Low stock notifications sent");

            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error sending low stock notifications");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpPost("notifications/custom")]
    public async Task<ActionResult> SendCustomNotification([FromBody] CustomNotificationRequest request)
    {
        try
        {
            var result = await _notificationService.SendCustomMessageAsync(request.PhoneNumber, request.Message);

            _logger.LogInformation("Custom notification sent to {PhoneNumber}", request.PhoneNumber);

            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error sending custom notification");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpGet("whatsapp/status")]
    public ActionResult GetWhatsAppStatus()
    {
        try
        {
            var mode = _configuration["WhatsAppMode"] ?? "mock";
            var recipient = _configuration["AdminPhoneNumbers"] ?? "+919876543210";
            var twilioNumber = _configuration["Twilio:WhatsAppNumber"];

            var configured = mode == "twilio"
                ? !string.IsNullOrEmpty(_configuration["Twilio:AccountSid"]) && 
                  !string.IsNullOrEmpty(_configuration["Twilio:AuthToken"])
                : true;

            return Ok(new
            {
                mode,
                recipient,
                configured,
                twilioNumber
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting WhatsApp status");
            return StatusCode(500, new { error = ex.Message });
        }
    }
}

public class CustomNotificationRequest
{
    public string PhoneNumber { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}
