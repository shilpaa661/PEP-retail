using Microsoft.AspNetCore.Mvc;
using PepRetail.API.Models;
using PepRetail.API.Services;

namespace PepRetail.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;
    private readonly IProductService _productService;
    private readonly ILogger<OrdersController> _logger;

    public OrdersController(
        IOrderService orderService,
        IProductService productService,
        ILogger<OrdersController> logger)
    {
        _orderService = orderService;
        _productService = productService;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<List<Order>>> GetOrders(
        [FromQuery] int page = 1,
        [FromQuery] int limit = 20)
    {
        try
        {
            var orders = await _orderService.GetAllAsync(page, limit);
            return Ok(orders);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting orders");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Order>> GetOrder(string id)
    {
        try
        {
            var order = await _orderService.GetByIdAsync(id);
            
            if (order == null)
            {
                return NotFound(new { error = "Order not found" });
            }

            return Ok(order);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting order {OrderId}", id);
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpGet("my-orders")]
    public async Task<ActionResult<List<Order>>> GetMyOrders()
    {
        try
        {
            // Get customerId from JWT token (HttpContext.Items["UserId"])
            var customerId = HttpContext.Items["UserId"]?.ToString();
            
            if (string.IsNullOrEmpty(customerId))
            {
                return Unauthorized(new { error = "User not authenticated" });
            }

            var orders = await _orderService.GetByCustomerIdAsync(customerId);
            return Ok(orders);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting customer orders");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpPost]
    public async Task<ActionResult<Order>> CreateOrder([FromBody] Order order)
    {
        try
        {
            // Get customerId from JWT token
            var customerId = HttpContext.Items["UserId"]?.ToString();
            
            if (string.IsNullOrEmpty(customerId))
            {
                return Unauthorized(new { error = "User not authenticated" });
            }

            order.CustomerId = customerId;

            // Update stock for each item
            foreach (var item in order.Items)
            {
                await _productService.UpdateStockAsync(item.ProductId, -item.Quantity);
            }

            var created = await _orderService.CreateAsync(order);
            return CreatedAtAction(nameof(GetOrder), new { id = created.Id }, created);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating order");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpPatch("{id}/status")]
    public async Task<ActionResult<Order>> UpdateStatus(string id, [FromBody] Dictionary<string, string> body)
    {
        try
        {
            if (!body.ContainsKey("status"))
            {
                return BadRequest(new { error = "Status is required" });
            }

            var updated = await _orderService.UpdateStatusAsync(id, body["status"]);
            
            if (updated == null)
            {
                return NotFound(new { error = "Order not found" });
            }

            return Ok(updated);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating order status {OrderId}", id);
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpPatch("{id}/payment")]
    public async Task<ActionResult<Order>> UpdatePaymentStatus(string id, [FromBody] Dictionary<string, string> body)
    {
        try
        {
            if (!body.ContainsKey("paymentStatus"))
            {
                return BadRequest(new { error = "Payment status is required" });
            }

            var paymentIntentId = body.ContainsKey("paymentIntentId") ? body["paymentIntentId"] : null;
            var updated = await _orderService.UpdatePaymentStatusAsync(id, body["paymentStatus"], paymentIntentId);
            
            if (updated == null)
            {
                return NotFound(new { error = "Order not found" });
            }

            return Ok(updated);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating payment status {OrderId}", id);
            return StatusCode(500, new { error = ex.Message });
        }
    }
}
