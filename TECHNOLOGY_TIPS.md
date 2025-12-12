# Technology Tips & Common Stacks

## 🎯 PEP Retail Technology Stack

### **Current Stack (MERN + Azure)**
```
Frontend:  HTML5, CSS3, Vanilla JavaScript
Backend:   Node.js v18+ with Express.js
Database:  MongoDB (NoSQL)
Cloud:     Azure (Application Insights, Notification Hub)
Messaging: Twilio WhatsApp API
Auth:      JWT (JSON Web Tokens)
```

---

## 📚 Common Technology Stacks

### **1. MERN Stack** (Your Current Stack)
```
MongoDB    → Database (NoSQL)
Express.js → Backend Framework
React      → Frontend (can upgrade from Vanilla JS)
Node.js    → Runtime Environment
```

**Pros:**
- ✅ Full JavaScript ecosystem
- ✅ Fast development
- ✅ Large community support
- ✅ Easy to scale

**Cons:**
- ❌ No strong typing (unless using TypeScript)
- ❌ MongoDB not ideal for complex relationships

**Use Cases:**
- E-commerce (like PEP Retail)
- Social media apps
- Real-time applications
- Content management systems

---

### **2. MEAN Stack**
```
MongoDB    → Database
Express.js → Backend Framework
Angular    → Frontend (instead of React)
Node.js    → Runtime
```

**Differences from MERN:**
- Uses Angular instead of React
- TypeScript by default
- More opinionated structure
- Better for enterprise apps

---

### **3. LAMP Stack** (Classic)
```
Linux      → Operating System
Apache     → Web Server
MySQL      → Database (Relational)
PHP        → Programming Language
```

**Pros:**
- ✅ Mature and stable
- ✅ Great documentation
- ✅ WordPress, Drupal support

**Cons:**
- ❌ PHP declining popularity
- ❌ Not ideal for modern SPAs

**Use Cases:**
- Content websites
- WordPress sites
- Traditional web applications

---

### **4. JAMstack** (Modern)
```
JavaScript → Dynamic functionality
APIs       → Backend services
Markup     → Pre-built HTML
```

**Examples:**
- Next.js + Vercel
- Gatsby + Netlify
- Nuxt.js + Netlify

**Pros:**
- ✅ Lightning fast performance
- ✅ Better SEO
- ✅ Easy deployment

**Use Cases:**
- Blogs
- Marketing sites
- Static e-commerce

---

### **5. Serverless Stack**
```
Frontend:  React/Vue/Angular
Backend:   AWS Lambda / Azure Functions
Database:  DynamoDB / Cosmos DB
Auth:      Auth0 / Firebase Auth
Storage:   S3 / Azure Blob Storage
```

**Pros:**
- ✅ No server management
- ✅ Auto-scaling
- ✅ Pay per use

**Cons:**
- ❌ Vendor lock-in
- ❌ Cold start issues

---

### **6. Python Stack (Django/Flask)**
```
Django/Flask → Web Framework
PostgreSQL   → Database
React/Vue    → Frontend
Redis        → Caching
```

**Pros:**
- ✅ Great for AI/ML integration
- ✅ Clean syntax
- ✅ Django admin panel

**Use Cases:**
- Data-heavy applications
- Machine learning apps
- API backends

---

### **7. .NET Stack (Microsoft)**
```
C# / .NET Core → Backend
SQL Server     → Database
React/Angular  → Frontend
Azure          → Cloud Platform
```

**Pros:**
- ✅ Enterprise-grade
- ✅ Strong typing
- ✅ Great tooling (Visual Studio)
- ✅ Azure integration

**Use Cases:**
- Enterprise applications
- Financial systems
- Large-scale apps

---

### **8. Ruby on Rails Stack**
```
Ruby on Rails → Full-stack Framework
PostgreSQL    → Database
Redis         → Caching
Heroku        → Deployment
```

**Pros:**
- ✅ Rapid development
- ✅ Convention over configuration
- ✅ Great for MVPs

**Use Cases:**
- Startups
- MVPs
- SaaS applications

---

### **9. Hybrid Stack: Express.js + .NET**
```
Frontend:      React/Vue/Angular
API Gateway:   Express.js (Node.js)
Core Services: .NET Core / C#
Database:      SQL Server + MongoDB
Cache:         Redis
Message Queue: RabbitMQ / Azure Service Bus
Cloud:         Azure
```

**Architecture Pattern:**
```
┌─────────────┐
│   Frontend  │
│ (React/Vue) │
└──────┬──────┘
       │
       ▼
┌──────────────────┐
│   Express.js     │  ← API Gateway (Node.js)
│   Port 5000      │  - Route requests
└────┬────────┬────┘  - Handle auth
     │        │       - WebSocket support
     ▼        ▼       - Real-time features
┌─────────┐ ┌──────────────┐
│  .NET   │ │  .NET Core   │  ← Microservices (C#)
│ Service │ │  Service     │  - Business logic
│ (8001)  │ │  (8002)      │  - Heavy processing
└─────────┘ └──────────────┘  - Enterprise features
```

**Why This Combination?**

**Express.js Strengths:**
- ✅ Fast development for APIs
- ✅ Excellent for real-time features (WebSocket)
- ✅ Great npm ecosystem
- ✅ Lightweight and flexible
- ✅ Easy to prototype

**.NET Core Strengths:**
- ✅ High performance for CPU-intensive tasks
- ✅ Strong typing and compile-time checks
- ✅ Enterprise-grade security
- ✅ Great for complex business logic
- ✅ Excellent debugging tools (Visual Studio)

**Use Cases:**
- Enterprise applications needing both speed and robustness
- Systems with real-time + batch processing
- Migrating from .NET to Node.js gradually
- Teams with mixed skill sets (JavaScript + C#)

**Implementation Example:**

**1. Express.js API Gateway (server/gateway.js)**
```javascript
const express = require('express');
const axios = require('axios');
const app = express();

// Forward requests to .NET services
app.get('/api/orders/:id', async (req, res) => {
  try {
    // Call .NET Core service
    const response = await axios.get(
      `http://localhost:8001/orders/${req.params.id}`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Express handles real-time features
const http = require('http').createServer(app);
const io = require('socket.io')(http);

io.on('connection', (socket) => {
  console.log('Client connected');
  // Real-time notifications
  socket.on('order-update', (data) => {
    io.emit('order-status', data);
  });
});

http.listen(5000);
```

**2. .NET Core Service (OrderService/Controllers/OrdersController.cs)**
```csharp
using Microsoft.AspNetCore.Mvc;

namespace OrderService.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrdersController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrder(string id)
        {
            try
            {
                var order = await _orderService.GetOrderAsync(id);
                return Ok(order);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPost]
        public async Task<IActionResult> CreateOrder([FromBody] OrderDto order)
        {
            // Complex validation and business logic
            var result = await _orderService.ProcessOrderAsync(order);
            return CreatedAtAction(nameof(GetOrder), new { id = result.Id }, result);
        }
    }
}
```

**3. Communication Between Services**

**Option A: REST API Calls**
```javascript
// Express.js → .NET Core
const orderData = await axios.post('http://localhost:8001/orders', {
  customerId: '123',
  items: [{ productId: '456', quantity: 2 }]
});
```

**Option B: Message Queue (RabbitMQ)**
```javascript
// Express.js publishes event
const amqp = require('amqplib');
const connection = await amqp.connect('amqp://localhost');
const channel = await connection.createChannel();
channel.sendToQueue('order-queue', Buffer.from(JSON.stringify(order)));
```

```csharp
// .NET Core consumes event
public class OrderConsumer : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var factory = new ConnectionFactory() { HostName = "localhost" };
        using var connection = factory.CreateConnection();
        using var channel = connection.CreateModel();
        
        var consumer = new EventingBasicConsumer(channel);
        consumer.Received += (model, ea) =>
        {
            var body = ea.Body.ToArray();
            var message = Encoding.UTF8.GetString(body);
            // Process order
        };
        
        channel.BasicConsume("order-queue", true, consumer);
        await Task.Delay(Timeout.Infinite, stoppingToken);
    }
}
```

**Option C: gRPC (High Performance)**
```javascript
// Express.js calls .NET via gRPC
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const packageDefinition = protoLoader.loadSync('order.proto');
const orderProto = grpc.loadPackageDefinition(packageDefinition);
const client = new orderProto.OrderService('localhost:8001', 
  grpc.credentials.createInsecure());

client.GetOrder({ id: '123' }, (error, response) => {
  console.log(response);
});
```

**When to Use This Hybrid Approach:**

**✅ Use Express.js for:**
- API Gateway / BFF (Backend for Frontend)
- Real-time features (WebSocket, SSE)
- Quick prototyping
- File uploads/downloads
- Static file serving
- Simple CRUD operations
- Integration with third-party APIs

**✅ Use .NET Core for:**
- Complex business logic
- Data processing pipelines
- Payment processing
- Financial calculations
- Report generation
- PDF generation
- Email services
- Background jobs
- Security-critical operations

**Pros of Hybrid Approach:**
- ✅ Best of both worlds
- ✅ Use right tool for each job
- ✅ Gradual migration path
- ✅ Team specialization (JS devs + C# devs)
- ✅ Better performance for specific tasks

**Cons:**
- ❌ More complex architecture
- ❌ Need to manage multiple codebases
- ❌ Inter-service communication overhead
- ❌ Debugging across services harder
- ❌ DevOps complexity increases

**Deployment Options:**

**Docker Compose (Development)**
```yaml
version: '3.8'
services:
  gateway:
    build: ./express-gateway
    ports:
      - "5000:5000"
    environment:
      - ORDER_SERVICE_URL=http://order-service:8001
  
  order-service:
    build: ./dotnet-order-service
    ports:
      - "8001:8001"
    environment:
      - ConnectionStrings__DefaultConnection=Server=db;Database=Orders
  
  db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      - SA_PASSWORD=YourPassword123
      - ACCEPT_EULA=Y
```

**Azure Deployment**
```
┌─────────────────────┐
│  Azure Front Door   │  ← Load balancer + CDN
└──────────┬──────────┘
           │
    ┌──────┴──────┐
    ▼             ▼
┌─────────┐  ┌──────────┐
│ App     │  │ App      │
│ Service │  │ Service  │
│ (Node)  │  │ (.NET)   │
└─────────┘  └──────────┘
    │             │
    └──────┬──────┘
           ▼
    ┌──────────────┐
    │ Azure SQL DB │
    └──────────────┘
```

**Real-World Example: E-commerce**

```
Express.js Gateway (Port 5000)
├── GET  /api/products        → MongoDB (Express handles)
├── POST /api/cart            → Redis (Express handles)
├── WS   /notifications       → Socket.IO (Express handles)
│
├── POST /api/orders          → .NET Service (Port 8001)
├── GET  /api/reports         → .NET Service (Port 8002)
├── POST /api/payments        → .NET Service (Port 8003)
└── POST /api/invoices        → .NET Service (Port 8004)
```

**Migration Path:**

**Phase 1: Start with Express.js**
- Build entire app in Express.js
- Get to market quickly

**Phase 2: Identify Bottlenecks**
- Find slow/complex operations
- Identify security-critical features

**Phase 3: Extract to .NET Services**
- Move payment processing → .NET
- Move report generation → .NET
- Keep real-time features in Express

**Phase 4: Optimize**
- Add caching (Redis)
- Implement message queues
- Scale services independently

**Recommended for:**
- 🎯 Large enterprises with mixed teams
- 🎯 Systems requiring high performance + rapid development
- 🎯 Gradual modernization of legacy .NET apps
- 🎯 Projects needing both real-time and batch processing

---

## 🔄 Migrating Express.js to .NET Core

### **Complete Component Mapping**

#### **1. Basic Server Setup**

**Express.js (JavaScript)**
```javascript
const express = require('express');
const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

**ASP.NET Core (C#)**
```csharp
// Program.cs (.NET 6+)
var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

var app = builder.Build();

// Configure middleware
app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();
```

---

#### **2. Routing & Controllers**

**Express.js Routes**
```javascript
// routes/products.js
const express = require('express');
const router = express.Router();

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.json(product);
});

// POST /api/products
router.post('/', async (req, res) => {
  const product = new Product(req.body);
  await product.save();
  res.status(201).json(product);
});

// PUT /api/products/:id
router.put('/:id', async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id, 
    req.body, 
    { new: true }
  );
  res.json(product);
});

// DELETE /api/products/:id
router.delete('/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.status(204).send();
});

module.exports = router;

// server.js
app.use('/api/products', require('./routes/products'));
```

**.NET Core Controllers**
```csharp
// Controllers/ProductsController.cs
using Microsoft.AspNetCore.Mvc;

namespace PepRetail.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly IProductService _productService;

        public ProductsController(IProductService productService)
        {
            _productService = productService;
        }

        // GET /api/products
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Product>>> GetProducts()
        {
            try
            {
                var products = await _productService.GetAllAsync();
                return Ok(products);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        // GET /api/products/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Product>> GetProduct(string id)
        {
            var product = await _productService.GetByIdAsync(id);
            
            if (product == null)
            {
                return NotFound(new { error = "Not found" });
            }
            
            return Ok(product);
        }

        // POST /api/products
        [HttpPost]
        public async Task<ActionResult<Product>> CreateProduct([FromBody] Product product)
        {
            var created = await _productService.CreateAsync(product);
            return CreatedAtAction(nameof(GetProduct), new { id = created.Id }, created);
        }

        // PUT /api/products/5
        [HttpPut("{id}")]
        public async Task<ActionResult<Product>> UpdateProduct(string id, [FromBody] Product product)
        {
            var updated = await _productService.UpdateAsync(id, product);
            return Ok(updated);
        }

        // DELETE /api/products/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProduct(string id)
        {
            await _productService.DeleteAsync(id);
            return NoContent();
        }
    }
}
```

---

#### **3. Middleware**

**Express.js Middleware**
```javascript
// Authentication middleware
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Logging middleware
const loggerMiddleware = (req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
};

// Error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
};

// Apply middleware
app.use(loggerMiddleware);
app.use('/api/admin', authMiddleware);
app.use(errorHandler);
```

**.NET Core Middleware**
```csharp
// Middleware/AuthenticationMiddleware.cs
public class AuthenticationMiddleware
{
    private readonly RequestDelegate _next;
    private readonly IConfiguration _configuration;

    public AuthenticationMiddleware(RequestDelegate next, IConfiguration configuration)
    {
        _next = next;
        _configuration = configuration;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var token = context.Request.Headers["Authorization"]
            .FirstOrDefault()?.Split(" ").Last();

        if (string.IsNullOrEmpty(token))
        {
            context.Response.StatusCode = 401;
            await context.Response.WriteAsJsonAsync(new { error = "Unauthorized" });
            return;
        }

        try
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.ASCII.GetBytes(_configuration["JWT_SECRET"]);
            
            tokenHandler.ValidateToken(token, new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(key),
                ValidateIssuer = false,
                ValidateAudience = false
            }, out SecurityToken validatedToken);

            var jwtToken = (JwtSecurityToken)validatedToken;
            context.Items["User"] = jwtToken.Claims;

            await _next(context);
        }
        catch
        {
            context.Response.StatusCode = 401;
            await context.Response.WriteAsJsonAsync(new { error = "Invalid token" });
        }
    }
}

// Middleware/LoggingMiddleware.cs
public class LoggingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<LoggingMiddleware> _logger;

    public LoggingMiddleware(RequestDelegate next, ILogger<LoggingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        _logger.LogInformation($"{context.Request.Method} {context.Request.Path}");
        await _next(context);
    }
}

// Middleware/ErrorHandlingMiddleware.cs
public class ErrorHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ErrorHandlingMiddleware> _logger;

    public ErrorHandlingMiddleware(RequestDelegate next, ILogger<ErrorHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred");
            context.Response.StatusCode = 500;
            await context.Response.WriteAsJsonAsync(new { error = "Internal server error" });
        }
    }
}

// Program.cs - Register middleware
app.UseMiddleware<LoggingMiddleware>();
app.UseMiddleware<ErrorHandlingMiddleware>();
app.UseWhen(
    context => context.Request.Path.StartsWithSegments("/api/admin"),
    appBuilder => appBuilder.UseMiddleware<AuthenticationMiddleware>()
);
```

---

#### **4. Database Connection**

**Express.js + MongoDB (Mongoose)**
```javascript
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  maxPoolSize: 10
});

// Model
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  stock: { type: Number, default: 0 }
});

const Product = mongoose.model('Product', productSchema);

// Usage
const products = await Product.find({ isActive: true });
const product = await Product.findById(id);
await product.save();
```

**.NET Core + MongoDB**
```csharp
// Models/Product.cs
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

public class Product
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; }

    [BsonElement("name")]
    public string Name { get; set; }

    [BsonElement("price")]
    public decimal Price { get; set; }

    [BsonElement("stock")]
    public int Stock { get; set; } = 0;
}

// Services/MongoDbService.cs
using MongoDB.Driver;

public class MongoDbService
{
    private readonly IMongoDatabase _database;

    public MongoDbService(IConfiguration configuration)
    {
        var client = new MongoClient(configuration["MONGODB_URI"]);
        _database = client.GetDatabase("pep-retail");
    }

    public IMongoCollection<T> GetCollection<T>(string name)
    {
        return _database.GetCollection<T>(name);
    }
}

// Services/ProductService.cs
public class ProductService : IProductService
{
    private readonly IMongoCollection<Product> _products;

    public ProductService(MongoDbService mongoDb)
    {
        _products = mongoDb.GetCollection<Product>("products");
    }

    public async Task<List<Product>> GetAllAsync()
    {
        return await _products.Find(p => p.IsActive).ToListAsync();
    }

    public async Task<Product> GetByIdAsync(string id)
    {
        return await _products.Find(p => p.Id == id).FirstOrDefaultAsync();
    }

    public async Task<Product> CreateAsync(Product product)
    {
        await _products.InsertOneAsync(product);
        return product;
    }
}

// Program.cs - Register services
builder.Services.AddSingleton<MongoDbService>();
builder.Services.AddScoped<IProductService, ProductService>();
```

**.NET Core + SQL Server (Entity Framework)**
```csharp
// Models/Product.cs
using System.ComponentModel.DataAnnotations;

public class Product
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(200)]
    public string Name { get; set; }

    [Required]
    public decimal Price { get; set; }

    public int Stock { get; set; } = 0;
}

// Data/ApplicationDbContext.cs
using Microsoft.EntityFrameworkCore;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Product> Products { get; set; }
}

// Program.cs
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Usage in Service
public class ProductService : IProductService
{
    private readonly ApplicationDbContext _context;

    public ProductService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<Product>> GetAllAsync()
    {
        return await _context.Products.Where(p => p.IsActive).ToListAsync();
    }
}
```

---

#### **5. Authentication & JWT**

**Express.js + JWT**
```javascript
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  const token = jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
  
  res.json({ token, user: { id: user._id, email, role: user.role } });
});
```

**.NET Core + JWT**
```csharp
// Controllers/AuthController.cs
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IUserService _userService;
    private readonly IConfiguration _configuration;

    public AuthController(IUserService userService, IConfiguration configuration)
    {
        _userService = userService;
        _configuration = configuration;
    }

    [HttpPost("login")]
    public async Task<ActionResult> Login([FromBody] LoginRequest request)
    {
        var user = await _userService.GetByEmailAsync(request.Email);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.Password))
        {
            return Unauthorized(new { error = "Invalid credentials" });
        }

        var token = GenerateJwtToken(user);

        return Ok(new
        {
            token,
            user = new { id = user.Id, email = user.Email, role = user.Role }
        });
    }

    private string GenerateJwtToken(User user)
    {
        var tokenHandler = new JwtSecurityTokenHandler();
        var key = Encoding.ASCII.GetBytes(_configuration["JWT_SECRET"]);
        
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim("userId", user.Id),
                new Claim(ClaimTypes.Role, user.Role)
            }),
            Expires = DateTime.UtcNow.AddHours(24),
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(key),
                SecurityAlgorithms.HmacSha256Signature)
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }
}

// Program.cs - Add JWT Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.ASCII.GetBytes(builder.Configuration["JWT_SECRET"])),
            ValidateIssuer = false,
            ValidateAudience = false
        };
    });

app.UseAuthentication();
app.UseAuthorization();
```

---

#### **6. Environment Variables**

**Express.js (.env)**
```javascript
require('dotenv').config();

const port = process.env.PORT || 5000;
const dbUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;
```

**.NET Core (appsettings.json + Environment Variables)**
```csharp
// appsettings.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=PepRetail;Trusted_Connection=true;"
  },
  "JWT_SECRET": "your-secret-key",
  "PORT": "5000"
}

// Program.cs - Access configuration
var port = builder.Configuration["PORT"] ?? "5000";
var jwtSecret = builder.Configuration["JWT_SECRET"];
var dbConnection = builder.Configuration.GetConnectionString("DefaultConnection");

// Environment-specific files
// appsettings.Development.json
// appsettings.Production.json

// Access in services
public class MyService
{
    private readonly IConfiguration _configuration;

    public MyService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public void DoSomething()
    {
        var apiKey = _configuration["EXTERNAL_API_KEY"];
    }
}
```

---

#### **7. Dependency Injection**

**Express.js (Manual)**
```javascript
// services/productService.js
class ProductService {
  constructor(database) {
    this.db = database;
  }
  
  async getAll() {
    return await this.db.products.find();
  }
}

// Manual injection
const productService = new ProductService(database);
```

**.NET Core (Built-in DI)**
```csharp
// Services/IProductService.cs
public interface IProductService
{
    Task<List<Product>> GetAllAsync();
    Task<Product> GetByIdAsync(string id);
}

// Services/ProductService.cs
public class ProductService : IProductService
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<ProductService> _logger;

    public ProductService(
        ApplicationDbContext context,
        ILogger<ProductService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<List<Product>> GetAllAsync()
    {
        return await _context.Products.ToListAsync();
    }
}

// Program.cs - Register services
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddSingleton<ICacheService, CacheService>();
builder.Services.AddTransient<IEmailService, EmailService>();

// Controller - Automatic injection
public class ProductsController : ControllerBase
{
    private readonly IProductService _productService;

    public ProductsController(IProductService productService)
    {
        _productService = productService;
    }
}
```

---

#### **8. Static Files & CORS**

**Express.js**
```javascript
const express = require('express');
const cors = require('cors');

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));
```

**.NET Core**
```csharp
// Program.cs
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", builder =>
    {
        builder.WithOrigins("http://localhost:3000")
               .AllowCredentials()
               .AllowAnyMethod()
               .AllowAnyHeader();
    });
});

app.UseCors("AllowFrontend");

app.UseStaticFiles(); // Serves from wwwroot by default

// Custom static file directory
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(
        Path.Combine(Directory.GetCurrentDirectory(), "uploads")),
    RequestPath = "/uploads"
});
```

---

#### **9. File Uploads**

**Express.js (Multer)**
```javascript
const multer = require('multer');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

app.post('/api/upload', upload.single('file'), (req, res) => {
  res.json({ filename: req.file.filename });
});
```

**.NET Core**
```csharp
[HttpPost("upload")]
public async Task<ActionResult> UploadFile(IFormFile file)
{
    if (file == null || file.Length == 0)
    {
        return BadRequest("No file uploaded");
    }

    var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "uploads");
    Directory.CreateDirectory(uploadsFolder);

    var fileName = $"{DateTime.Now.Ticks}-{file.FileName}";
    var filePath = Path.Combine(uploadsFolder, fileName);

    using (var stream = new FileStream(filePath, FileMode.Create))
    {
        await file.CopyToAsync(stream);
    }

    return Ok(new { filename = fileName });
}
```

---

#### **10. Real-time Communication**

**Express.js (Socket.IO)**
```javascript
const http = require('http').createServer(app);
const io = require('socket.io')(http);

io.on('connection', (socket) => {
  console.log('Client connected');
  
  socket.on('message', (data) => {
    io.emit('broadcast', data);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

http.listen(5000);
```

**.NET Core (SignalR)**
```csharp
// Hubs/ChatHub.cs
using Microsoft.AspNetCore.SignalR;

public class ChatHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        Console.WriteLine("Client connected");
        await base.OnConnectedAsync();
    }

    public async Task SendMessage(string message)
    {
        await Clients.All.SendAsync("ReceiveMessage", message);
    }

    public override async Task OnDisconnectedAsync(Exception exception)
    {
        Console.WriteLine("Client disconnected");
        await base.OnDisconnectedAsync(exception);
    }
}

// Program.cs
builder.Services.AddSignalR();

app.MapHub<ChatHub>("/chat");

// Client (JavaScript)
const connection = new signalR.HubConnectionBuilder()
    .withUrl("/chat")
    .build();

connection.on("ReceiveMessage", (message) => {
    console.log(message);
});

await connection.start();
await connection.invoke("SendMessage", "Hello!");
```

---

### **Migration Strategy**

**Phase 1: Parallel Development**
1. Keep Express.js running
2. Build .NET Core version alongside
3. Test both versions

**Phase 2: Gradual Cutover**
1. Deploy .NET Core to staging
2. Run A/B tests
3. Monitor performance

**Phase 3: Full Migration**
1. Switch DNS/Load balancer to .NET
2. Keep Express.js as backup
3. Decommission after stability

**Phase 4: Optimization**
1. Implement caching
2. Optimize database queries
3. Add monitoring (Application Insights)

---

### **Key Differences Summary**

| Feature | Express.js | ASP.NET Core |
|---------|-----------|--------------|
| **Language** | JavaScript | C# |
| **Typing** | Dynamic | Static (compiled) |
| **Performance** | Good | Excellent |
| **Middleware** | Functions | Classes |
| **DI** | Manual | Built-in |
| **Async** | Promises/async-await | Tasks/async-await |
| **ORM** | Mongoose (NoSQL) | Entity Framework (SQL) |
| **Real-time** | Socket.IO | SignalR |
| **Package Manager** | npm | NuGet |
| **File Structure** | Flexible | Convention-based |

---

### **When to Migrate**

**✅ Migrate to .NET when:**
- Need better performance (CPU-intensive)
- Want compile-time type safety
- Building enterprise applications
- Team knows C# better
- Need Visual Studio integration
- Microsoft stack (Azure, SQL Server)

**❌ Stay with Express.js when:**
- Team is JavaScript-focused
- Need rapid prototyping
- Large npm ecosystem dependency
- Frontend developers doing backend
- Smaller, simpler applications

---

## 🚀 Technology Selection Guide

### **Choose MERN/MEAN when:**
- ✅ Building full-stack JavaScript apps
- ✅ Need real-time features
- ✅ Team knows JavaScript
- ✅ Flexible data structure (NoSQL)

### **Choose LAMP when:**
- ✅ Building WordPress/traditional sites
- ✅ Need mature, stable platform
- ✅ Relational data structure

### **Choose Python/Django when:**
- ✅ Need AI/ML integration
- ✅ Data science requirements
- ✅ Admin interface needed

### **Choose .NET when:**
- ✅ Enterprise application
- ✅ Microsoft ecosystem
- ✅ Strong typing required

### **Choose Serverless when:**
- ✅ Variable traffic patterns
- ✅ Microservices architecture
- ✅ Want minimal DevOps

---

## 💡 Best Practices for Your Stack

### **1. Node.js + Express Best Practices**

```javascript
// ✅ Use async/await instead of callbacks
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Use environment variables
const PORT = process.env.PORT || 5000;

// ✅ Error handling middleware
app.use((err, req, res, next) => {
  logger.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// ✅ Input validation
const validateProduct = (req, res, next) => {
  const { name, price } = req.body;
  if (!name || price < 0) {
    return res.status(400).json({ error: 'Invalid input' });
  }
  next();
};
```

### **2. MongoDB Best Practices**

```javascript
// ✅ Use indexes for frequently queried fields
productSchema.index({ sku: 1, category: 1 });

// ✅ Use lean() for read-only queries (faster)
const products = await Product.find({ isActive: true }).lean();

// ✅ Use aggregation for complex queries
const stats = await Order.aggregate([
  { $match: { status: 'completed' } },
  { $group: { _id: null, total: { $sum: '$amount' } } }
]);

// ✅ Limit returned fields
const products = await Product.find().select('name price stock');
```

### **3. Frontend Best Practices**

```javascript
// ✅ Debounce search inputs
const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

// ✅ Handle loading states
async function loadData() {
  showLoader();
  try {
    const data = await api.getData();
    renderData(data);
  } catch (error) {
    showError(error);
  } finally {
    hideLoader();
  }
}

// ✅ Cache API responses
const cache = new Map();
async function cachedFetch(url) {
  if (cache.has(url)) return cache.get(url);
  const data = await fetch(url).then(r => r.json());
  cache.set(url, data);
  return data;
}
```

### **4. Security Best Practices**

```javascript
// ✅ Hash passwords (bcrypt)
const hashedPassword = await bcrypt.hash(password, 10);

// ✅ Validate JWT tokens
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// ✅ Sanitize user input
const sanitize = require('mongo-sanitize');
const cleanInput = sanitize(req.body);

// ✅ Rate limiting
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);
```

### **5. Performance Optimization**

```javascript
// ✅ Use compression
const compression = require('compression');
app.use(compression());

// ✅ Enable caching
app.use(express.static('public', { maxAge: '1d' }));

// ✅ Use connection pooling (MongoDB)
mongoose.connect(uri, {
  maxPoolSize: 10,
  minPoolSize: 5
});

// ✅ Lazy loading images
<img src="placeholder.jpg" data-src="actual-image.jpg" loading="lazy">

// ✅ Code splitting (if using React)
const Product = React.lazy(() => import('./Product'));
```

---

## 🛠️ Development Tools Recommendations

### **Essential VS Code Extensions**
```
1. ESLint               → Code quality
2. Prettier             → Code formatting
3. GitLens              → Git integration
4. Thunder Client      → API testing
5. MongoDB for VS Code → Database management
6. Azure Tools         → Azure integration
7. Live Server         → Local development
8. Error Lens          → Inline errors
```

### **Debugging Tools**
```
1. Chrome DevTools     → Frontend debugging
2. Postman/Thunder     → API testing
3. MongoDB Compass     → Database GUI
4. Node.js Inspector   → Backend debugging
5. Azure Monitor       → Cloud monitoring
```

### **Testing Tools**
```
1. Jest               → Unit testing
2. Supertest          → API testing
3. Cypress            → E2E testing
4. MongoDB Memory     → Test database
```

---

## 📊 Monitoring & Analytics

### **Application Monitoring**
```javascript
// ✅ Your current setup (Azure Application Insights)
- Request tracking
- Error logging
- Performance metrics
- Custom events

// ✅ Add user analytics
appInsights.defaultClient.trackEvent({
  name: 'ProductPurchased',
  properties: { productId, userId, amount }
});

// ✅ Track API performance
const startTime = Date.now();
// ... do work ...
appInsights.defaultClient.trackMetric({
  name: 'APIResponseTime',
  value: Date.now() - startTime
});
```

### **Error Tracking**
```javascript
// ✅ Centralized error logging
const logError = (error, context) => {
  console.error(error);
  appInsights.defaultClient.trackException({ exception: error });
  // Send to error tracking service (Sentry, Rollbar)
};

// ✅ Unhandled promise rejections
process.on('unhandledRejection', (error) => {
  logError(error, 'Unhandled Promise Rejection');
});
```

---

## 🔄 Migration Paths

### **If You Outgrow Current Stack:**

**1. Add TypeScript** (Recommended Next Step)
```bash
npm install typescript @types/node @types/express --save-dev
```

**2. Upgrade to React** (Better UI Management)
```bash
npm install react react-dom
# Gradually migrate Vanilla JS → React components
```

**3. Add Redis** (Better Caching)
```bash
npm install redis
# Cache frequently accessed data
```

**4. Microservices** (Scale Specific Services)
```
Payment Service     → Separate server
Notification Service → Separate server
Product Service     → Separate server
```

**5. GraphQL** (Better API Design)
```bash
npm install apollo-server-express graphql
# Replace REST with GraphQL
```

---

## 🎓 Learning Resources

### **For Your Current Stack:**
```
1. Node.js Official Docs    → nodejs.org
2. Express.js Guide         → expressjs.com
3. MongoDB University       → university.mongodb.com (FREE)
4. Azure Learn              → learn.microsoft.com/azure
5. JavaScript Info          → javascript.info
```

### **Advanced Topics:**
```
1. Microservices            → microservices.io
2. System Design            → github.com/donnemartin/system-design-primer
3. Cloud Architecture       → cloud.google.com/architecture
4. DevOps                   → devops.com
```

---

## 📈 Scalability Tips

### **Database Optimization**
```javascript
// ✅ Indexes
db.products.createIndex({ "category": 1, "price": -1 })

// ✅ Sharding (for large datasets)
sh.shardCollection("retail.products", { "_id": "hashed" })

// ✅ Read replicas
mongoose.connect(uri, { readPreference: 'secondaryPreferred' })
```

### **Caching Strategy**
```javascript
// ✅ In-memory cache (small apps)
const cache = new Map();

// ✅ Redis (production)
const redis = require('redis');
const client = redis.createClient();

// ✅ CDN (static assets)
// Use Cloudflare, AWS CloudFront, or Azure CDN
```

### **Load Balancing**
```
1. Nginx         → Reverse proxy
2. Azure Load    → Cloud load balancer
3. PM2 Cluster   → Node.js clustering
```

---

## 🚦 Current Stack Health Check

### **What You're Doing Right:**
- ✅ Using environment variables
- ✅ Azure Application Insights monitoring
- ✅ MongoDB with proper schemas
- ✅ JWT authentication
- ✅ RESTful API design
- ✅ Modular code structure
- ✅ Error logging
- ✅ Twilio integration for notifications

### **Recommended Improvements:**
- 🔄 Add TypeScript for type safety
- 🔄 Implement Redis caching
- 🔄 Add automated testing (Jest)
- 🔄 Set up CI/CD pipeline
- 🔄 Add input validation library (Joi/Yup)
- 🔄 Implement rate limiting
- 🔄 Add request/response compression
- 🔄 Set up database backups

---

## 🎯 Summary

**Your Stack (MERN + Azure) is excellent for:**
- ✅ E-commerce applications
- ✅ Real-time features
- ✅ Scalable cloud deployment
- ✅ Full JavaScript development

**Continue building with confidence!** Your technology choices are solid and modern. Focus on:
1. Writing clean, maintainable code
2. Adding tests gradually
3. Monitoring performance
4. Iterating based on user feedback

---

**Need help choosing technologies for a new project?**
Ask yourself:
1. What's the primary use case?
2. What does the team know?
3. What are the performance requirements?
4. What's the budget?
5. What's the timeline?

Then pick the stack that best fits those criteria! 🚀
