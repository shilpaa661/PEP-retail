using MongoDB.Driver;
using PepRetail.API.Data;
using PepRetail.API.Models;

namespace PepRetail.API.Services;

public interface IProductService
{
    Task<List<Product>> GetAllAsync(int page = 1, int limit = 20, string? category = null, string? search = null, bool? isFeatured = null);
    Task<Product?> GetByIdAsync(string id);
    Task<Product> CreateAsync(Product product);
    Task<Product?> UpdateAsync(string id, Product product);
    Task<bool> DeleteAsync(string id);
    Task<List<string>> GetCategoriesAsync();
    Task<List<Product>> GetLowStockProductsAsync();
    Task<bool> UpdateStockAsync(string id, int quantity);
}

public class ProductService : IProductService
{
    private readonly IMongoCollection<Product> _products;
    private readonly ILogger<ProductService> _logger;

    public ProductService(MongoDbService mongoDb, ILogger<ProductService> logger)
    {
        _products = mongoDb.GetCollection<Product>("products");
        _logger = logger;
    }

    public async Task<List<Product>> GetAllAsync(int page = 1, int limit = 20, string? category = null, string? search = null, bool? isFeatured = null)
    {
        var filterBuilder = Builders<Product>.Filter;
        var filter = filterBuilder.Eq(p => p.IsActive, true);

        if (!string.IsNullOrEmpty(category))
        {
            filter &= filterBuilder.Eq(p => p.Category, category);
        }

        if (!string.IsNullOrEmpty(search))
        {
            var searchFilter = filterBuilder.Or(
                filterBuilder.Regex(p => p.Name, new MongoDB.Bson.BsonRegularExpression(search, "i")),
                filterBuilder.Regex(p => p.Description, new MongoDB.Bson.BsonRegularExpression(search, "i"))
            );
            filter &= searchFilter;
        }

        if (isFeatured.HasValue)
        {
            filter &= filterBuilder.Eq(p => p.IsFeatured, isFeatured.Value);
        }

        var skip = (page - 1) * limit;

        return await _products.Find(filter)
            .Skip(skip)
            .Limit(limit)
            .SortByDescending(p => p.CreatedAt)
            .ToListAsync();
    }

    public async Task<Product?> GetByIdAsync(string id)
    {
        return await _products.Find(p => p.Id == id).FirstOrDefaultAsync();
    }

    public async Task<Product> CreateAsync(Product product)
    {
        product.CreatedAt = DateTime.UtcNow;
        product.UpdatedAt = DateTime.UtcNow;
        await _products.InsertOneAsync(product);
        _logger.LogInformation("Product created: {ProductId}", product.Id);
        return product;
    }

    public async Task<Product?> UpdateAsync(string id, Product product)
    {
        product.UpdatedAt = DateTime.UtcNow;
        var update = Builders<Product>.Update
            .Set(p => p.Name, product.Name)
            .Set(p => p.Description, product.Description)
            .Set(p => p.Price, product.Price)
            .Set(p => p.Category, product.Category)
            .Set(p => p.Stock, product.Stock)
            .Set(p => p.SKU, product.SKU)
            .Set(p => p.ImageUrl, product.ImageUrl)
            .Set(p => p.IsActive, product.IsActive)
            .Set(p => p.IsFeatured, product.IsFeatured)
            .Set(p => p.LowStockThreshold, product.LowStockThreshold)
            .Set(p => p.UpdatedAt, product.UpdatedAt);

        var result = await _products.FindOneAndUpdateAsync(
            p => p.Id == id,
            update,
            new FindOneAndUpdateOptions<Product> { ReturnDocument = ReturnDocument.After }
        );

        _logger.LogInformation("Product updated: {ProductId}", id);
        return result;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var result = await _products.DeleteOneAsync(p => p.Id == id);
        _logger.LogInformation("Product deleted: {ProductId}", id);
        return result.DeletedCount > 0;
    }

    public async Task<List<string>> GetCategoriesAsync()
    {
        return await _products.Distinct<string>("category", Builders<Product>.Filter.Empty).ToListAsync();
    }

    public async Task<List<Product>> GetLowStockProductsAsync()
    {
        var filter = Builders<Product>.Filter.Where(p => 
            p.IsActive && p.Stock <= p.LowStockThreshold);

        return await _products.Find(filter).ToListAsync();
    }

    public async Task<bool> UpdateStockAsync(string id, int quantity)
    {
        var update = Builders<Product>.Update
            .Inc(p => p.Stock, quantity)
            .Set(p => p.UpdatedAt, DateTime.UtcNow);

        var result = await _products.UpdateOneAsync(p => p.Id == id, update);
        return result.ModifiedCount > 0;
    }
}
