using MongoDB.Driver;
using PepRetail.API.Data;
using PepRetail.API.Models;

namespace PepRetail.API.Services;

public interface ICustomerService
{
    Task<Customer?> GetByIdAsync(string id);
    Task<Customer?> GetByEmailAsync(string email);
    Task<Customer> CreateAsync(Customer customer);
    Task<Customer?> UpdateAsync(string id, Customer customer);
    Task<List<Customer>> GetAllAsync(int page = 1, int limit = 20);
}

public class CustomerService : ICustomerService
{
    private readonly IMongoCollection<Customer> _customers;
    private readonly ILogger<CustomerService> _logger;

    public CustomerService(MongoDbService mongoDb, ILogger<CustomerService> logger)
    {
        _customers = mongoDb.GetCollection<Customer>("customers");
        _logger = logger;
    }

    public async Task<Customer?> GetByIdAsync(string id)
    {
        return await _customers.Find(c => c.Id == id).FirstOrDefaultAsync();
    }

    public async Task<Customer?> GetByEmailAsync(string email)
    {
        return await _customers.Find(c => c.Email == email).FirstOrDefaultAsync();
    }

    public async Task<Customer> CreateAsync(Customer customer)
    {
        customer.CreatedAt = DateTime.UtcNow;
        customer.UpdatedAt = DateTime.UtcNow;
        await _customers.InsertOneAsync(customer);
        _logger.LogInformation("Customer created: {CustomerId}", customer.Id);
        return customer;
    }

    public async Task<Customer?> UpdateAsync(string id, Customer customer)
    {
        customer.UpdatedAt = DateTime.UtcNow;
        var update = Builders<Customer>.Update
            .Set(c => c.Name, customer.Name)
            .Set(c => c.Phone, customer.Phone)
            .Set(c => c.Address, customer.Address)
            .Set(c => c.IsActive, customer.IsActive)
            .Set(c => c.UpdatedAt, customer.UpdatedAt);

        var result = await _customers.FindOneAndUpdateAsync(
            c => c.Id == id,
            update,
            new FindOneAndUpdateOptions<Customer> { ReturnDocument = ReturnDocument.After }
        );

        _logger.LogInformation("Customer updated: {CustomerId}", id);
        return result;
    }

    public async Task<List<Customer>> GetAllAsync(int page = 1, int limit = 20)
    {
        var skip = (page - 1) * limit;
        return await _customers.Find(_ => true)
            .Skip(skip)
            .Limit(limit)
            .SortByDescending(c => c.CreatedAt)
            .ToListAsync();
    }
}
