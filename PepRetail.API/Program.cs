using Microsoft.ApplicationInsights.AspNetCore.Extensions;
using Microsoft.OpenApi.Models;
using PepRetail.API.Data;
using PepRetail.API.Middleware;
using PepRetail.API.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "PEP Retail API",
        Version = "v1",
        Description = "Retail Product Catalogue and Order Workflow System - .NET Core API"
    });

    // Add JWT authentication to Swagger
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Enter 'Bearer' [space] and then your token in the text input below.",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", builder =>
    {
        builder.AllowAnyOrigin()
               .AllowAnyMethod()
               .AllowAnyHeader();
    });
});

// Azure Application Insights
var appInsightsConnectionString = builder.Configuration["Azure:ApplicationInsights:ConnectionString"];
if (!string.IsNullOrEmpty(appInsightsConnectionString))
{
    builder.Services.AddApplicationInsightsTelemetry(new ApplicationInsightsServiceOptions
    {
        ConnectionString = appInsightsConnectionString
    });
    builder.Logging.AddApplicationInsights();
    Console.WriteLine("✅ Azure Application Insights configured");
}

// MongoDB
builder.Services.AddSingleton<MongoDbService>();

// Register services
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddScoped<ICustomerService, CustomerService>();
builder.Services.AddScoped<ICartService, CartService>();
builder.Services.AddScoped<INotificationService, TwilioWhatsAppService>();

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "PEP Retail API v1");
        c.RoutePrefix = "swagger";
    });
}

// Custom middleware
app.UseErrorHandling();
app.UseRequestLogging();

// Built-in middleware
app.UseHttpsRedirection();
app.UseCors("AllowAll");

// Serve static files from client directory
var clientPath = Path.Combine(Directory.GetCurrentDirectory(), "..", "client");
if (Directory.Exists(clientPath))
{
    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(clientPath),
        RequestPath = ""
    });
}

// JWT authentication middleware
app.UseJwtMiddleware();

app.UseAuthorization();

app.MapControllers();

// Default route
app.MapGet("/", () => Results.Redirect("/index.html"));

// Health check endpoint
app.MapGet("/api/health", () => new
{
    status = "healthy",
    timestamp = DateTime.UtcNow,
    version = "1.0.0",
    framework = ".NET 8.0"
});

Console.WriteLine("=".PadRight(80, '='));
Console.WriteLine("🚀 PEP Retail API (.NET Core) Starting...");
Console.WriteLine("=".PadRight(80, '='));
Console.WriteLine($"📍 Environment: {app.Environment.EnvironmentName}");
Console.WriteLine($"🔧 Configuration loaded from: appsettings.json");

var port = builder.Configuration["PORT"] ?? "5001";
Console.WriteLine($"🌐 Server will run on: http://localhost:{port}");
Console.WriteLine($"📚 Swagger UI: http://localhost:{port}/swagger");
Console.WriteLine($"🗄️  MongoDB: {builder.Configuration.GetConnectionString("MongoDB")}");

var whatsappMode = builder.Configuration["WhatsAppMode"] ?? "mock";
Console.WriteLine($"📱 WhatsApp Mode: {whatsappMode.ToUpper()}");

Console.WriteLine("=".PadRight(80, '='));

app.Run($"http://localhost:{port}");
