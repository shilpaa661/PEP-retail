using Microsoft.AspNetCore.Mvc;
using PepRetail.API.Models;
using PepRetail.API.Services;

namespace PepRetail.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CartController : ControllerBase
{
    private readonly ICartService _cartService;
    private readonly ILogger<CartController> _logger;

    public CartController(ICartService cartService, ILogger<CartController> logger)
    {
        _cartService = cartService;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<Cart>> GetCart()
    {
        try
        {
            var customerId = HttpContext.Items["UserId"]?.ToString();
            
            if (string.IsNullOrEmpty(customerId))
            {
                return Unauthorized(new { error = "User not authenticated" });
            }

            var cart = await _cartService.GetByCustomerIdAsync(customerId);
            
            if (cart == null)
            {
                return Ok(new { items = new List<object>(), totalAmount = 0 });
            }

            return Ok(cart);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting cart");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpPost("items")]
    public async Task<ActionResult<Cart>> AddItem([FromBody] AddItemRequest request)
    {
        try
        {
            var customerId = HttpContext.Items["UserId"]?.ToString();
            
            if (string.IsNullOrEmpty(customerId))
            {
                return Unauthorized(new { error = "User not authenticated" });
            }

            var cart = await _cartService.AddItemAsync(customerId, request.ProductId, request.Quantity);
            return Ok(cart);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error adding item to cart");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpPut("items/{productId}")]
    public async Task<ActionResult<Cart>> UpdateItem(string productId, [FromBody] UpdateItemRequest request)
    {
        try
        {
            var customerId = HttpContext.Items["UserId"]?.ToString();
            
            if (string.IsNullOrEmpty(customerId))
            {
                return Unauthorized(new { error = "User not authenticated" });
            }

            var cart = await _cartService.UpdateItemQuantityAsync(customerId, productId, request.Quantity);
            return Ok(cart);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating cart item");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpDelete("items/{productId}")]
    public async Task<ActionResult<Cart>> RemoveItem(string productId)
    {
        try
        {
            var customerId = HttpContext.Items["UserId"]?.ToString();
            
            if (string.IsNullOrEmpty(customerId))
            {
                return Unauthorized(new { error = "User not authenticated" });
            }

            var cart = await _cartService.RemoveItemAsync(customerId, productId);
            return Ok(cart);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error removing cart item");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpDelete]
    public async Task<IActionResult> ClearCart()
    {
        try
        {
            var customerId = HttpContext.Items["UserId"]?.ToString();
            
            if (string.IsNullOrEmpty(customerId))
            {
                return Unauthorized(new { error = "User not authenticated" });
            }

            await _cartService.ClearCartAsync(customerId);
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error clearing cart");
            return StatusCode(500, new { error = ex.Message });
        }
    }
}

public class AddItemRequest
{
    public string ProductId { get; set; } = string.Empty;
    public int Quantity { get; set; }
}

public class UpdateItemRequest
{
    public int Quantity { get; set; }
}
