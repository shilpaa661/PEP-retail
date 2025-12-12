using MongoDB.Driver;
using PepRetail.API.Data;
using PepRetail.API.Models;

namespace PepRetail.API.Services;

public interface IOrderService
{
    Task<List<Order>> GetAllAsync(int page = 1, int limit = 20);
    Task<Order?> GetByIdAsync(string id);
    Task<List<Order>> GetByCustomerIdAsync(string customerId);
    Task<Order> CreateAsync(Order order);
    Task<Order?> UpdateStatusAsync(string id, string status);
    Task<Order?> UpdatePaymentStatusAsync(string id, string paymentStatus, string? paymentIntentId = null);
    Task<Dictionary<string, object>> GetStatsAsync();
}

public class OrderService : IOrderService
{
    private readonly IMongoCollection<Order> _orders;
    private readonly ILogger<OrderService> _logger;

    public OrderService(MongoDbService mongoDb, ILogger<OrderService> logger)
    {
        _orders = mongoDb.GetCollection<Order>("orders");
        _logger = logger;
    }

    public async Task<List<Order>> GetAllAsync(int page = 1, int limit = 20)
    {
        var skip = (page - 1) * limit;
        return await _orders.Find(_ => true)
            .Skip(skip)
            .Limit(limit)
            .SortByDescending(o => o.CreatedAt)
            .ToListAsync();
    }

    public async Task<Order?> GetByIdAsync(string id)
    {
        return await _orders.Find(o => o.Id == id).FirstOrDefaultAsync();
    }

    public async Task<List<Order>> GetByCustomerIdAsync(string customerId)
    {
        return await _orders.Find(o => o.CustomerId == customerId)
            .SortByDescending(o => o.CreatedAt)
            .ToListAsync();
    }

    public async Task<Order> CreateAsync(Order order)
    {
        order.OrderNumber = $"ORD-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString()[..8].ToUpper()}";
        order.CreatedAt = DateTime.UtcNow;
        order.UpdatedAt = DateTime.UtcNow;
        
        await _orders.InsertOneAsync(order);
        _logger.LogInformation("Order created: {OrderId} - {OrderNumber}", order.Id, order.OrderNumber);
        
        return order;
    }

    public async Task<Order?> UpdateStatusAsync(string id, string status)
    {
        var update = Builders<Order>.Update
            .Set(o => o.Status, status)
            .Set(o => o.UpdatedAt, DateTime.UtcNow);

        var result = await _orders.FindOneAndUpdateAsync(
            o => o.Id == id,
            update,
            new FindOneAndUpdateOptions<Order> { ReturnDocument = ReturnDocument.After }
        );

        _logger.LogInformation("Order status updated: {OrderId} - Status: {Status}", id, status);
        return result;
    }

    public async Task<Order?> UpdatePaymentStatusAsync(string id, string paymentStatus, string? paymentIntentId = null)
    {
        var updateBuilder = Builders<Order>.Update
            .Set(o => o.PaymentStatus, paymentStatus)
            .Set(o => o.UpdatedAt, DateTime.UtcNow);

        if (!string.IsNullOrEmpty(paymentIntentId))
        {
            updateBuilder = updateBuilder.Set(o => o.PaymentIntentId, paymentIntentId);
        }

        var result = await _orders.FindOneAndUpdateAsync(
            o => o.Id == id,
            updateBuilder,
            new FindOneAndUpdateOptions<Order> { ReturnDocument = ReturnDocument.After }
        );

        _logger.LogInformation("Order payment status updated: {OrderId} - Status: {PaymentStatus}", id, paymentStatus);
        return result;
    }

    public async Task<Dictionary<string, object>> GetStatsAsync()
    {
        var totalOrders = await _orders.CountDocumentsAsync(_ => true);
        var pendingOrders = await _orders.CountDocumentsAsync(o => o.Status == "pending");
        var completedOrders = await _orders.CountDocumentsAsync(o => o.Status == "completed");

        var revenueResult = await _orders.Aggregate()
            .Match(o => o.PaymentStatus == "paid")
            .Group(o => 1, g => new { TotalRevenue = g.Sum(o => o.TotalAmount) })
            .FirstOrDefaultAsync();

        return new Dictionary<string, object>
        {
            { "totalOrders", totalOrders },
            { "pendingOrders", pendingOrders },
            { "completedOrders", completedOrders },
            { "totalRevenue", revenueResult?.TotalRevenue ?? 0 }
        };
    }
}
