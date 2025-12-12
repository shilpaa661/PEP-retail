# Connect to Azure SQL Database with SSMS

## Download SQL Server Management Studio (SSMS)

### Option 1: Download from Microsoft
1. Visit: https://aka.ms/ssmsfullsetup
2. Download the latest version (SSMS 19 or higher)
3. Run the installer `SSMS-Setup-ENU.exe`
4. Follow the installation wizard
5. Restart your computer if prompted

### Option 2: Direct Download Links
- **SSMS 19.3**: https://go.microsoft.com/fwlink/?linkid=2252187
- **SSMS 18.12**: https://go.microsoft.com/fwlink/?linkid=2199013

**System Requirements:**
- Windows 10/11 or Windows Server 2016+
- .NET Framework 4.7.2 or later
- 2GB RAM minimum (4GB+ recommended)

## Connect to Azure SQL Database

### Step 1: Open SSMS
1. Launch **SQL Server Management Studio**
2. The "Connect to Server" dialog will appear automatically

### Step 2: Enter Connection Details

**Connection Settings:**

| Field | Value |
|-------|-------|
| **Server type** | Database Engine |
| **Server name** | `pepretail-server.database.windows.net` |
| **Authentication** | SQL Server Authentication |
| **Login** | `pepretailadmin` |
| **Password** | `PepRetail@2025` |

**Important:** Click "Options >>" and go to "Connection Properties" tab:
- **Connect to database:** `pepretail-db`

### Step 3: Connect
1. Click **Connect**
2. Wait for connection to establish
3. You should see your server in Object Explorer

## Firewall Configuration

If connection fails with firewall error:

### Option A: Add IP via SSMS
1. SSMS will show a dialog: "Your client IP address does not have access"
2. Click **Sign In** to authenticate with Azure
3. SSMS will automatically add your IP to the firewall

### Option B: Add IP via Azure Portal
1. Go to **Azure Portal** (portal.azure.com)
2. Navigate to your SQL Server: `pepretail-server`
3. Select **Networking** (or **Firewalls and virtual networks**)
4. Click **+ Add your client IPv4 address**
5. Save changes

### Option C: Add IP via PowerShell
```powershell
# Get your public IP
$myIP = (Invoke-WebRequest -Uri "https://api.ipify.org").Content

# Add firewall rule (requires Azure CLI)
az sql server firewall-rule create `
  --resource-group pepretail-rg `
  --server pepretail-server `
  --name MyWorkstationIP `
  --start-ip-address $myIP `
  --end-ip-address $myIP
```

## Verify Database Setup

### Check Tables
1. Expand **Databases** → **pepretail-db** → **Tables**
2. You should see:
   - `dbo.Customers`
   - `dbo.Orders`
   - `dbo.Products`

### Query Tables
```sql
-- Check if tables exist
SELECT TABLE_NAME 
FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_TYPE = 'BASE TABLE';

-- Count records
SELECT 'Customers' as TableName, COUNT(*) as RecordCount FROM Customers
UNION ALL
SELECT 'Products', COUNT(*) FROM Products
UNION ALL
SELECT 'Orders', COUNT(*) FROM Orders;

-- View admin user
SELECT id, email, firstName, lastName, role, isActive, createdAt 
FROM Customers 
WHERE role = 'admin';

-- View all products
SELECT id, name, category, price, stock, isActive 
FROM Products 
ORDER BY category, name;
```

## Create Database (If Not Exists)

If the database doesn't exist yet:

```sql
-- Run this in master database
CREATE DATABASE [pepretail-db];
```

Then reconnect to `pepretail-db` and create tables:

```sql
-- Create Customers table
CREATE TABLE Customers (
    id INT IDENTITY(1,1) PRIMARY KEY,
    email NVARCHAR(255) NOT NULL UNIQUE,
    password NVARCHAR(255) NOT NULL,
    firstName NVARCHAR(100) NOT NULL,
    lastName NVARCHAR(100) NOT NULL,
    phone NVARCHAR(20),
    role NVARCHAR(20) DEFAULT 'customer',
    isActive BIT DEFAULT 1,
    createdAt DATETIME DEFAULT GETDATE(),
    updatedAt DATETIME DEFAULT GETDATE()
);

-- Create Products table
CREATE TABLE Products (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(255) NOT NULL,
    description NVARCHAR(MAX),
    category NVARCHAR(100),
    price DECIMAL(10,2) NOT NULL,
    compareAtPrice DECIMAL(10,2),
    sku NVARCHAR(100) UNIQUE,
    stock INT DEFAULT 0,
    brand NVARCHAR(100),
    images NVARCHAR(MAX),
    tags NVARCHAR(MAX),
    isActive BIT DEFAULT 1,
    isFeatured BIT DEFAULT 0,
    createdAt DATETIME DEFAULT GETDATE(),
    updatedAt DATETIME DEFAULT GETDATE()
);

-- Create Orders table
CREATE TABLE Orders (
    id INT IDENTITY(1,1) PRIMARY KEY,
    orderNumber NVARCHAR(50) UNIQUE NOT NULL,
    customerId INT NOT NULL,
    items NVARCHAR(MAX),
    shippingAddress NVARCHAR(MAX),
    billingAddress NVARCHAR(MAX),
    paymentMethod NVARCHAR(50),
    orderStatus NVARCHAR(50) DEFAULT 'pending',
    paymentStatus NVARCHAR(50) DEFAULT 'pending',
    subtotal DECIMAL(10,2),
    tax DECIMAL(10,2),
    shippingCost DECIMAL(10,2),
    total DECIMAL(10,2),
    trackingNumber NVARCHAR(100),
    notes NVARCHAR(MAX),
    statusHistory NVARCHAR(MAX),
    createdAt DATETIME DEFAULT GETDATE(),
    updatedAt DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (customerId) REFERENCES Customers(id)
);

-- Create indexes for better performance
CREATE INDEX IX_Products_Category ON Products(category);
CREATE INDEX IX_Products_Active ON Products(isActive);
CREATE INDEX IX_Orders_Customer ON Orders(customerId);
CREATE INDEX IX_Orders_Status ON Orders(orderStatus);
```

## Insert Sample Data

```sql
-- Insert admin user (password is hashed version of 'Admin@123')
INSERT INTO Customers (email, password, firstName, lastName, role)
VALUES (
    'admin@pepretail.com',
    '$2a$10$XQZ8QhZ8QhZ8QhZ8QhZ8Qu', -- You'll need to use the app to create this
    'Admin',
    'User',
    'admin'
);

-- Insert sample products
INSERT INTO Products (name, description, category, price, compareAtPrice, sku, stock, brand, images, tags, isFeatured)
VALUES 
('iPhone 13 Pro', 'Latest Apple smartphone with Pro camera system', 'Smartphones', 999.99, 1099.99, 'IP13P-128-BLU', 50, 'Apple', 
 '["https://via.placeholder.com/300"]', '["smartphone","apple","5g"]', 1),

('Samsung Galaxy S21', 'Flagship Android smartphone', 'Smartphones', 899.99, NULL, 'SGS21-128-BLK', 30, 'Samsung',
 '["https://via.placeholder.com/300"]', '["smartphone","samsung","android"]', 1),

('MacBook Pro 14"', 'Powerful laptop with M1 Pro chip', 'Laptops', 1999.99, 2299.99, 'MBP14-512-SLV', 20, 'Apple',
 '["https://via.placeholder.com/300"]', '["laptop","apple","m1"]', 1),

('Sony WH-1000XM4', 'Premium noise-cancelling headphones', 'Audio', 349.99, 399.99, 'SONY-WH1000XM4', 40, 'Sony',
 '["https://via.placeholder.com/300"]', '["headphones","wireless","noise-cancelling"]', 0);
```

## Useful Queries for Management

### View Customer Orders
```sql
SELECT 
    o.id,
    o.orderNumber,
    c.firstName + ' ' + c.lastName as CustomerName,
    c.email,
    o.total,
    o.orderStatus,
    o.paymentStatus,
    o.createdAt
FROM Orders o
INNER JOIN Customers c ON o.customerId = c.id
ORDER BY o.createdAt DESC;
```

### Low Stock Products
```sql
SELECT name, sku, stock, price
FROM Products
WHERE stock < 10 AND isActive = 1
ORDER BY stock ASC;
```

### Sales Summary
```sql
SELECT 
    COUNT(*) as TotalOrders,
    SUM(total) as TotalRevenue,
    AVG(total) as AverageOrderValue,
    SUM(CASE WHEN paymentStatus = 'paid' THEN 1 ELSE 0 END) as PaidOrders
FROM Orders;
```

### Products by Category
```sql
SELECT 
    category,
    COUNT(*) as ProductCount,
    AVG(price) as AvgPrice,
    SUM(stock) as TotalStock
FROM Products
WHERE isActive = 1
GROUP BY category
ORDER BY ProductCount DESC;
```

### Recent Registrations
```sql
SELECT TOP 10
    firstName + ' ' + lastName as CustomerName,
    email,
    createdAt
FROM Customers
WHERE role = 'customer'
ORDER BY createdAt DESC;
```

## Troubleshooting

### Error: "Cannot open server"
**Solution:** Check server name format
- ✅ Correct: `pepretail-server.database.windows.net`
- ❌ Wrong: `pepretail-server` or `pepretail-server.com`

### Error: "Login failed for user"
**Solution:** 
1. Verify username and password in Azure Portal
2. Ensure SQL Authentication is enabled
3. Check if user exists on the server

### Error: "Cannot open database"
**Solution:**
1. Verify database name: `pepretail-db`
2. Check "Connection Properties" tab in SSMS
3. Ensure database exists in Azure

### Error: "Your client IP address does not have access"
**Solution:**
1. Click "Sign In" in SSMS dialog to auto-add IP
2. Or manually add IP in Azure Portal → SQL Server → Networking

### Connection Timeout
**Solution:**
1. Check internet connection
2. Verify firewall isn't blocking port 1433
3. Try increasing connection timeout in SSMS Options

## Alternative Tools

### Azure Data Studio
- Free, cross-platform alternative to SSMS
- Download: https://aka.ms/azuredatastudio
- Supports Windows, macOS, Linux
- Modern UI with notebooks and extensions

### VS Code with SQL Extension
- Install **SQL Server (mssql)** extension
- Connect using same credentials
- Good for lightweight queries

### Azure Portal Query Editor
1. Go to Azure Portal
2. Navigate to your database
3. Click "Query editor"
4. Login and run queries in browser

## Connection String for Reference

If needed in other tools:

```
Server=pepretail-server.database.windows.net;Database=pepretail-db;User Id=pepretailadmin;Password=PepRetail@2025;Encrypt=true;TrustServerCertificate=false;Connection Timeout=30;
```

## Security Recommendations

1. **Change Default Password**: Update `PepRetail@2025` to a stronger password
2. **Restrict IP Access**: Only allow specific IPs in firewall rules
3. **Enable Azure AD Authentication**: For better security
4. **Use VPN**: Connect through VPN for added security
5. **Enable Auditing**: Track database access and changes
6. **Backup Regularly**: Configure automated backups in Azure

## Next Steps

1. ✅ Install SSMS
2. ✅ Connect to Azure SQL Database
3. ✅ Verify tables exist (or create them)
4. ✅ Insert sample data
5. ✅ Test queries
6. ⬜ Run your Node.js application
7. ⬜ Test login with admin@pepretail.com
8. ⬜ Verify products display correctly

---

**Note:** Your application will automatically create tables on first run if they don't exist. You can also seed data using:

```powershell
node server/config/seed.js
```

This is easier than manual SQL insertion!
