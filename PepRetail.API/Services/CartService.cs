using MongoDB.Driver;
using PepRetail.API.Data;
using PepRetail.API.Models;

namespace PepRetail.API.Services;

public interface ICartService
{
    Task<Cart?> GetByCustomerIdAsync(string customerId);
    Task<Cart> AddItemAsync(string customerId, string productId, int quantity);
    Task<Cart> UpdateItemQuantityAsync(string customerId, string productId, int quantity);
    Task<Cart> RemoveItemAsync(string customerId, string productId);
    Task<bool> ClearCartAsync(string customerId);
}

public class CartService : ICartService
{
    private readonly IMongoCollection<Cart> _carts;
    private readonly IProductService _productService;
    private readonly ILogger<CartService> _logger;

    public CartService(
        MongoDbService mongoDb,
        IProductService productService,
        ILogger<CartService> logger)
    {
        _carts = mongoDb.GetCollection<Cart>("carts");
        _productService = productService;
        _logger = logger;
    }

    public async Task<Cart?> GetByCustomerIdAsync(string customerId)
    {
        return await _carts.Find(c => c.CustomerId == customerId).FirstOrDefaultAsync();
    }

    public async Task<Cart> AddItemAsync(string customerId, string productId, int quantity)
    {
        var cart = await GetByCustomerIdAsync(customerId);
        var product = await _productService.GetByIdAsync(productId);

        if (product == null)
        {
            throw new Exception("Product not found");
        }

        if (cart == null)
        {
            cart = new Cart
            {
                CustomerId = customerId,
                Items = new List<CartItem>(),
                CreatedAt = DateTime.UtcNow
            };
        }

        var existingItem = cart.Items.FirstOrDefault(i => i.ProductId == productId);
        
        if (existingItem != null)
        {
            existingItem.Quantity += quantity;
        }
        else
        {
            cart.Items.Add(new CartItem
            {
                ProductId = productId,
                Quantity = quantity,
                Price = product.Price
            });
        }

        cart.TotalAmount = cart.Items.Sum(i => i.Price * i.Quantity);
        cart.UpdatedAt = DateTime.UtcNow;

        if (cart.Id == null)
        {
            await _carts.InsertOneAsync(cart);
        }
        else
        {
            await _carts.ReplaceOneAsync(c => c.Id == cart.Id, cart);
        }

        _logger.LogInformation("Item added to cart: Customer {CustomerId}, Product {ProductId}", customerId, productId);
        return cart;
    }

    public async Task<Cart> UpdateItemQuantityAsync(string customerId, string productId, int quantity)
    {
        var cart = await GetByCustomerIdAsync(customerId);
        
        if (cart == null)
        {
            throw new Exception("Cart not found");
        }

        var item = cart.Items.FirstOrDefault(i => i.ProductId == productId);
        
        if (item == null)
        {
            throw new Exception("Item not found in cart");
        }

        item.Quantity = quantity;
        cart.TotalAmount = cart.Items.Sum(i => i.Price * i.Quantity);
        cart.UpdatedAt = DateTime.UtcNow;

        await _carts.ReplaceOneAsync(c => c.Id == cart.Id, cart);
        
        _logger.LogInformation("Cart item updated: Customer {CustomerId}, Product {ProductId}", customerId, productId);
        return cart;
    }

    public async Task<Cart> RemoveItemAsync(string customerId, string productId)
    {
        var cart = await GetByCustomerIdAsync(customerId);
        
        if (cart == null)
        {
            throw new Exception("Cart not found");
        }

        cart.Items.RemoveAll(i => i.ProductId == productId);
        cart.TotalAmount = cart.Items.Sum(i => i.Price * i.Quantity);
        cart.UpdatedAt = DateTime.UtcNow;

        await _carts.ReplaceOneAsync(c => c.Id == cart.Id, cart);
        
        _logger.LogInformation("Cart item removed: Customer {CustomerId}, Product {ProductId}", customerId, productId);
        return cart;
    }

    public async Task<bool> ClearCartAsync(string customerId)
    {
        var result = await _carts.DeleteOneAsync(c => c.CustomerId == customerId);
        _logger.LogInformation("Cart cleared: Customer {CustomerId}", customerId);
        return result.DeletedCount > 0;
    }
}
