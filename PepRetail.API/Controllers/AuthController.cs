using Microsoft.AspNetCore.Mvc;
using PepRetail.API.Models;
using PepRetail.API.Services;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;

namespace PepRetail.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ICustomerService _customerService;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AuthController> _logger;

    public AuthController(
        ICustomerService customerService,
        IConfiguration configuration,
        ILogger<AuthController> logger)
    {
        _customerService = customerService;
        _configuration = configuration;
        _logger = logger;
    }

    [HttpPost("register")]
    public async Task<ActionResult> Register([FromBody] RegisterRequest request)
    {
        try
        {
            var existing = await _customerService.GetByEmailAsync(request.Email);
            
            if (existing != null)
            {
                return BadRequest(new { error = "Email already registered" });
            }

            var customer = new Customer
            {
                Name = request.Name,
                Email = request.Email,
                Password = BCrypt.Net.BCrypt.HashPassword(request.Password),
                Phone = request.Phone,
                Address = request.Address,
                Role = "customer"
            };

            var created = await _customerService.CreateAsync(customer);

            var token = GenerateJwtToken(created);

            _logger.LogInformation("Customer registered: {Email}", created.Email);

            return Ok(new
            {
                token,
                user = new
                {
                    id = created.Id,
                    name = created.Name,
                    email = created.Email,
                    role = created.Role
                }
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during registration");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    [HttpPost("login")]
    public async Task<ActionResult> Login([FromBody] LoginRequest request)
    {
        try
        {
            var customer = await _customerService.GetByEmailAsync(request.Email);

            if (customer == null || !BCrypt.Net.BCrypt.Verify(request.Password, customer.Password))
            {
                return Unauthorized(new { error = "Invalid credentials" });
            }

            var token = GenerateJwtToken(customer);

            _logger.LogInformation("Customer logged in: {Email}", customer.Email);

            return Ok(new
            {
                token,
                user = new
                {
                    id = customer.Id,
                    name = customer.Name,
                    email = customer.Email,
                    role = customer.Role
                }
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during login");
            return StatusCode(500, new { error = ex.Message });
        }
    }

    private string GenerateJwtToken(Customer customer)
    {
        var tokenHandler = new JwtSecurityTokenHandler();
        var key = Encoding.ASCII.GetBytes(_configuration["JwtSettings:Secret"] ?? throw new InvalidOperationException("JWT Secret not configured"));

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim("userId", customer.Id ?? ""),
                new Claim(ClaimTypes.Email, customer.Email),
                new Claim(ClaimTypes.Role, customer.Role)
            }),
            Expires = DateTime.UtcNow.AddHours(
                int.Parse(_configuration["JwtSettings:ExpirationHours"] ?? "24")),
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(key),
                SecurityAlgorithms.HmacSha256Signature)
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }
}

public class RegisterRequest
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Address { get; set; }
}

public class LoginRequest
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}
