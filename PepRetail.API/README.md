# PEP Retail .NET Core API

## 🎉 Migration Complete!

This is the **ASP.NET Core 8.0** version of the PEP Retail system, migrated from Express.js (Node.js).

## 📁 Project Structure

```
PepRetail.API/
├── Controllers/          # API Controllers
│   ├── ProductsController.cs
│   ├── OrdersController.cs
│   ├── CartController.cs
│   ├── AuthController.cs
│   └── AdminController.cs
├── Models/              # Data Models (MongoDB Entities)
│   ├── Product.cs
│   ├── Order.cs
│   ├── Customer.cs
│   ├── Cart.cs
│   └── NotificationLog.cs
├── Services/            # Business Logic Services
│   ├── ProductService.cs
│   ├── OrderService.cs
│   ├── CustomerService.cs
│   ├── CartService.cs
│   └── NotificationService.cs
├── Middleware/          # Custom Middleware
│   ├── JwtMiddleware.cs
│   ├── ErrorHandlingMiddleware.cs
│   └── LoggingMiddleware.cs
├── Data/                # Database Configuration
│   └── MongoDbService.cs
├── Program.cs           # Application Entry Point
├── appsettings.json     # Configuration
└── PepRetail.API.csproj # Project File
```

## 🚀 Getting Started

### Prerequisites

1. **.NET 8.0 SDK** - Download from [https://dotnet.microsoft.com/download](https://dotnet.microsoft.com/download)
2. **MongoDB** - Running on `localhost:27017`
3. **Visual Studio 2022** or **VS Code** with C# extension

### Installation Steps

1. **Install .NET 8.0 SDK**
   ```powershell
   # Download from https://dotnet.microsoft.com/download/dotnet/8.0
   # Or use winget
   winget install Microsoft.DotNet.SDK.8
   ```

2. **Navigate to the project**
   ```powershell
   cd c:\Users\Shilpa.Akula\PEP-retail\PepRetail.API
   ```

3. **Restore NuGet packages**
   ```powershell
   dotnet restore
   ```

4. **Configure appsettings.json**
   - Update MongoDB connection string
   - Add Azure Application Insights connection string
   - Configure Twilio credentials
   - Set JWT secret (minimum 32 characters)

5. **Build the project**
   ```powershell
   dotnet build
   ```

6. **Run the application**
   ```powershell
   dotnet run
   ```

The API will start on: **http://localhost:5001**

Swagger UI available at: **http://localhost:5001/swagger**

## 📝 Configuration

### appsettings.json

```json
{
  "ConnectionStrings": {
    "MongoDB": "mongodb://localhost:27017/pep-retail"
  },
  "JwtSettings": {
    "Secret": "your-secret-key-min-32-characters-long",
    "ExpirationHours": 24
  },
  "Azure": {
    "ApplicationInsights": {
      "ConnectionString": "InstrumentationKey=your-key"
    }
  },
  "Twilio": {
    "AccountSid": "ACxxxxx",
    "AuthToken": "your-auth-token",
    "WhatsAppNumber": "whatsapp:+14155238886"
  },
  "AdminPhoneNumbers": "+919876543210",
  "WhatsAppMode": "mock"
}
```

## 🔄 Key Differences from Node.js Version

| Feature | Express.js (Node.js) | ASP.NET Core (.NET) |
|---------|---------------------|-------------------|
| **Language** | JavaScript | C# |
| **Typing** | Dynamic | Static (Strongly Typed) |
| **Entry Point** | `server/index.js` | `Program.cs` |
| **Package Manager** | npm | NuGet |
| **Routes** | `app.use('/api/products', router)` | `[Route("api/[controller]")]` |
| **Middleware** | Functions | Classes |
| **DI** | Manual | Built-in Container |
| **Async** | `async/await` with Promises | `async/await` with Tasks |
| **MongoDB** | Mongoose | MongoDB.Driver |
| **Port** | 5000 | 5001 |

## 📚 API Endpoints

All endpoints remain the same as the Node.js version:

### Products
- `GET /api/products` - Get all products
- `GET /api/products/{id}` - Get product by ID
- `POST /api/products` - Create product
- `PUT /api/products/{id}` - Update product
- `DELETE /api/products/{id}` - Delete product
- `GET /api/products/meta/categories` - Get categories

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/{id}` - Get order by ID
- `GET /api/orders/my-orders` - Get customer's orders
- `POST /api/orders` - Create order
- `PATCH /api/orders/{id}/status` - Update order status

### Cart
- `GET /api/cart` - Get cart
- `POST /api/cart/items` - Add item to cart
- `PUT /api/cart/items/{productId}` - Update item quantity
- `DELETE /api/cart/items/{productId}` - Remove item
- `DELETE /api/cart` - Clear cart

### Auth
- `POST /api/auth/register` - Register new customer
- `POST /api/auth/login` - Login

### Admin
- `GET /api/admin/stats` - Get dashboard stats
- `GET /api/admin/customers` - Get all customers
- `GET /api/admin/notifications` - Get notifications
- `POST /api/admin/notifications/low-stock` - Send low stock alerts
- `POST /api/admin/notifications/custom` - Send custom message
- `GET /api/admin/whatsapp/status` - Get WhatsApp status

## 🛠️ Development

### Using Visual Studio 2022
1. Open `PepRetail.API.csproj`
2. Press F5 to run with debugger
3. Set breakpoints in code
4. Step through execution

### Using VS Code
1. Install C# Dev Kit extension
2. Open folder in VS Code
3. Press F5 to debug
4. Use integrated terminal for `dotnet` commands

### Hot Reload
```powershell
dotnet watch run
```

## 🧪 Testing

### Using Swagger UI
1. Navigate to `http://localhost:5001/swagger`
2. Test all endpoints interactively
3. Authenticate using Bearer token

### Using curl
```bash
# Register
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"Test123"}'

# Login
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test123"}'

# Get Products (with auth)
curl http://localhost:5001/api/products \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📦 Deployment

### Build for Production
```powershell
dotnet publish -c Release -o ./publish
```

### Deploy to Azure App Service
1. Create Azure App Service (Windows or Linux)
2. Configure connection strings and app settings
3. Deploy using Visual Studio or Azure CLI

```powershell
az webapp up --name pep-retail-api --resource-group pep-retail-rg
```

### Deploy to IIS
1. Publish to folder
2. Copy to IIS server
3. Create application pool (.NET Core)
4. Configure website in IIS

## 🔒 Security

- **JWT Authentication**: All protected routes require Bearer token
- **Password Hashing**: BCrypt.Net for secure password storage
- **CORS**: Configured to allow frontend access
- **HTTPS**: Enabled in production
- **Input Validation**: Model validation attributes

## 📊 Monitoring

### Application Insights
- Request tracking
- Exception logging
- Performance metrics
- Custom events

### Logging
- Console logging (Development)
- Application Insights (Production)
- File logging (optional)

## 🎯 Next Steps

1. **Install .NET SDK** if not already installed
2. **Run `dotnet restore`** to install dependencies
3. **Configure `appsettings.json`** with your credentials
4. **Start MongoDB** if not running
5. **Run `dotnet run`** to start the API
6. **Test with Swagger** at `http://localhost:5001/swagger`

## 🆚 Running Both Versions

You can run both Node.js and .NET versions simultaneously:

- **Node.js API**: `http://localhost:5000`
- **.NET API**: `http://localhost:5001`

Update your frontend to point to the .NET API by changing the port in `client/js/api.js`:

```javascript
const API_BASE_URL = 'http://localhost:5001/api';
```

## 📞 Support

For issues or questions:
1. Check Swagger documentation at `/swagger`
2. Review logs in console
3. Check Application Insights for errors
4. Refer to DOTNET_MIGRATION_GUIDE.md for detailed migration notes

---

**Happy coding with .NET! 🚀**
