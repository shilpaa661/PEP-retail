# Azure SQL Database Setup Guide

## Migration Complete! ✅

Your PEP Retail application has been successfully converted from MongoDB to Azure SQL Database.

## Files Converted

### 1. Database Configuration
- **server/config/database.js** - Azure SQL connection with mssql
- **server/config/seed.js** - SQL seed data with parameterized queries
- **.env** - Azure SQL connection variables

### 2. SQL Helper Functions
- **server/helpers/sqlHelpers.js** (NEW FILE)
  - `customerQueries` - Customer CRUD operations
  - `productQueries` - Product CRUD operations with filtering
  - `orderQueries` - Order management with joins

### 3. Routes Updated
- **server/routes/auth.js** - Registration and login with SQL
- **server/routes/products.js** - Product catalog with SQL queries
- **server/routes/orders.js** - Order processing with SQL
- **server/routes/admin.js** - Admin dashboard with SQL aggregations

### 4. Middleware Updated
- **server/middleware/auth.js** - JWT authentication with SQL lookups

## Database Schema

### Customers Table
```sql
- id (INT IDENTITY PRIMARY KEY)
- email (NVARCHAR UNIQUE)
- password (NVARCHAR)
- firstName (NVARCHAR)
- lastName (NVARCHAR)
- phone (NVARCHAR)
- role (NVARCHAR DEFAULT 'customer')
- isActive (BIT DEFAULT 1)
- createdAt (DATETIME DEFAULT GETDATE())
- updatedAt (DATETIME DEFAULT GETDATE())
```

### Products Table
```sql
- id (INT IDENTITY PRIMARY KEY)
- name (NVARCHAR)
- description (NVARCHAR)
- category (NVARCHAR)
- price (DECIMAL(10,2))
- compareAtPrice (DECIMAL(10,2))
- sku (NVARCHAR UNIQUE)
- stock (INT)
- brand (NVARCHAR)
- images (NVARCHAR - JSON array)
- tags (NVARCHAR - JSON array)
- isActive (BIT DEFAULT 1)
- isFeatured (BIT DEFAULT 0)
- createdAt (DATETIME DEFAULT GETDATE())
- updatedAt (DATETIME DEFAULT GETDATE())
```

### Orders Table
```sql
- id (INT IDENTITY PRIMARY KEY)
- orderNumber (NVARCHAR UNIQUE)
- customerId (INT FOREIGN KEY)
- items (NVARCHAR - JSON array)
- shippingAddress (NVARCHAR - JSON object)
- billingAddress (NVARCHAR - JSON object)
- paymentMethod (NVARCHAR)
- orderStatus (NVARCHAR DEFAULT 'pending')
- paymentStatus (NVARCHAR DEFAULT 'pending')
- subtotal (DECIMAL(10,2))
- tax (DECIMAL(10,2))
- shippingCost (DECIMAL(10,2))
- total (DECIMAL(10,2))
- trackingNumber (NVARCHAR)
- notes (NVARCHAR)
- statusHistory (NVARCHAR - JSON array)
- createdAt (DATETIME DEFAULT GETDATE())
- updatedAt (DATETIME DEFAULT GETDATE())
```

## Next Steps - Azure SQL Database Setup

### Option 1: Create Azure SQL Database in Azure Portal

1. **Sign in to Azure Portal**
   - Go to https://portal.azure.com

2. **Create SQL Database**
   - Click "Create a resource"
   - Select "SQL Database"
   - Fill in the details:
     - **Subscription**: Choose your subscription
     - **Resource Group**: Create new or use existing
     - **Database Name**: `pepretail-db`
     - **Server**: Create new server
       - Server name: `pepretail-server` (must be globally unique)
       - Location: Choose nearest region
       - Authentication: SQL authentication
       - Admin login: `pepretailadmin`
       - Password: Create strong password
     - **Compute + Storage**: Basic (cheapest) or Standard S0
     - Review and create

3. **Configure Firewall**
   - Go to your SQL Server (not database)
   - Select "Networking" or "Firewalls and virtual networks"
   - Add your client IP address
   - Enable "Allow Azure services to access server"
   - Save

4. **Get Connection Details**
   - Server name: `pepretail-server.database.windows.net`
   - Database: `pepretail-db`
   - Login: `pepretailadmin`
   - Password: Your password

### Option 2: Use Azure CLI (if installed)

```bash
# Login to Azure
az login

# Create resource group
az group create --name pepretail-rg --location eastus

# Create SQL Server
az sql server create \
  --name pepretail-server \
  --resource-group pepretail-rg \
  --location eastus \
  --admin-user pepretailadmin \
  --admin-password YourStrongPassword123!

# Configure firewall
az sql server firewall-rule create \
  --resource-group pepretail-rg \
  --server pepretail-server \
  --name AllowMyIP \
  --start-ip-address YOUR_IP \
  --end-ip-address YOUR_IP

# Create database
az sql db create \
  --resource-group pepretail-rg \
  --server pepretail-server \
  --name pepretail-db \
  --service-objective Basic
```

## Update .env File

Once you have your Azure SQL Database created, update the `.env` file:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Azure SQL Database Configuration
DB_SERVER=pepretail-server.database.windows.net
DB_NAME=pepretail-db
DB_USER=pepretailadmin
DB_PASSWORD=YourStrongPassword123!

# JWT Secret (generate a random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

## Initialize Database

After updating .env, run:

```powershell
# Start the server (will create tables automatically)
npm start

# In another terminal, seed the database
node server/config/seed.js
```

## Default Admin Credentials

After seeding:
- **Email**: admin@pepretail.com
- **Password**: Admin@123

## Testing the Application

1. **Start Backend Server**
   ```powershell
   npm start
   ```
   Server should start on http://localhost:5000

2. **Open Frontend**
   - Customer portal: `client/index.html`
   - Admin portal: `client/admin/index.html`

3. **Test Login**
   - Use admin credentials to test authentication
   - Create a customer account through registration

## Key Features

✅ **Customer Features**
- User registration and login
- Browse products with filtering
- Add to cart and checkout
- View order history

✅ **Admin Features**
- Dashboard with statistics
- Product management (CRUD)
- Order management
- Inventory tracking
- Customer management

## SQL Improvements Over MongoDB

1. **Strong Typing** - Data integrity with proper column types
2. **Relationships** - Foreign keys ensure data consistency
3. **Better Querying** - SQL joins for complex queries
4. **Transactions** - ACID compliance for orders
5. **Indexing** - Automatic indexes on primary/foreign keys
6. **JSON Support** - Arrays stored as JSON in NVARCHAR columns

## Connection String Format

If you prefer connection string format:
```
Server=pepretail-server.database.windows.net;Database=pepretail-db;User Id=pepretailadmin;Password=YourPassword;Encrypt=true;
```

## Troubleshooting

### Connection Issues
- Check firewall rules in Azure Portal
- Verify server name ends with `.database.windows.net`
- Ensure "Allow Azure services" is enabled

### Authentication Issues
- Verify username/password in .env
- Check if SQL authentication is enabled on server

### Table Not Found
- Run `npm start` first to create tables
- Check database connection is successful

## Cost Considerations

- **Basic Tier**: ~$5/month (5 DTUs, 2GB storage)
- **Standard S0**: ~$15/month (10 DTUs, 250GB storage)
- **Free Tier**: Available for 12 months with new Azure accounts

## Security Recommendations

1. **Change JWT_SECRET** - Use a strong random string
2. **Strong DB Password** - Use complex password
3. **IP Restrictions** - Limit firewall to specific IPs
4. **Environment Variables** - Never commit .env to git
5. **HTTPS** - Use HTTPS in production
6. **Password Hashing** - Already implemented with bcrypt

## Next Features to Add

- Password reset functionality
- Email notifications
- Payment gateway integration
- Image upload for products
- Order tracking emails
- Customer reviews
- Analytics dashboard

---

Need help? Check the server logs for detailed error messages.
