# 📊 WhatsApp Notification Logs - Database Table Location

## ✅ Log Storage

WhatsApp notification logs are now stored in **TWO places**:

### 1. **Console Output** (Real-time)
- Server terminal window
- See messages as they're sent
- Formatted with emojis and borders

### 2. **MongoDB Database** (Permanent)
- **Database**: `pep-retail`
- **Collection**: `notificationlogs`
- **Location**: `mongodb://localhost:27017/pep-retail`

---

## 📋 Database Schema

### Collection: `notificationlogs`

```javascript
{
  _id: ObjectId("..."),
  type: "whatsapp",              // Type of notification
  recipient: "+919876543210",    // Phone number
  title: "✅ Order Confirmed",   // Notification title
  message: "Order Number: ...",  // Full message text
  data: {                        // Additional data
    orderId: "...",
    orderNumber: "ORD-...",
    type: "order_confirmation"
  },
  status: "mock",                // Status: mock, sent, delivered, failed
  trackingId: "MOCK-1702...",    // Unique tracking ID
  sentAt: ISODate("2025-12-11..."),
  deliveredAt: ISODate("2025-12-11..."),
  mode: "mock",                  // mock or production
  metadata: {                    // Searchable metadata
    orderId: "...",
    orderNumber: "...",
    customerId: "...",
    productId: "...",
    source: "order_confirmation"
  },
  createdAt: ISODate("2025-12-11..."),
  updatedAt: ISODate("2025-12-11...")
}
```

---

## 🔍 How to View Logs

### Option 1: Admin Dashboard (Recommended)
1. Open browser: http://localhost:5000
2. Login as admin (`admin@pepretail.com` / `Admin@123`)
3. Navigate to **Notifications** menu
4. View all logs in a table with:
   - ✅ Filtering (by type, status, recipient)
   - 📊 Statistics (total, mock, delivered, failed)
   - 👁️ View details button
   - 🔄 Refresh button
   - 📄 Pagination

### Option 2: MongoDB Compass (GUI)
1. Download: https://www.mongodb.com/products/compass
2. Connect to: `mongodb://localhost:27017`
3. Select database: `pep-retail`
4. Open collection: `notificationlogs`
5. Browse/search logs

### Option 3: MongoDB Shell (Command Line)
```bash
# Connect to MongoDB
mongo

# Switch to database
use pep-retail

# View all logs
db.notificationlogs.find().pretty()

# View latest 10 logs
db.notificationlogs.find().sort({createdAt: -1}).limit(10)

# Search by phone number
db.notificationlogs.find({recipient: "+919876543210"})

# Search by status
db.notificationlogs.find({status: "mock"})

# Count logs
db.notificationlogs.count()

# Get statistics
db.notificationlogs.aggregate([
  { $group: { _id: "$status", count: { $sum: 1 } } }
])
```

### Option 4: API Endpoints
```bash
# Get all logs (requires admin token)
curl http://localhost:5000/api/admin/notifications/logs \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Filter by status
curl "http://localhost:5000/api/admin/notifications/logs?status=mock&limit=10" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Search by recipient
curl "http://localhost:5000/api/admin/notifications/logs?recipient=9876543210" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Get specific log by tracking ID
curl http://localhost:5000/api/admin/notifications/logs/MOCK-1702293000000-xyz789abc \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

---

## 📊 Available Filters in Admin UI

### Filter Options:
- **Type**: whatsapp, email, sms
- **Status**: mock, sent, delivered, failed
- **Recipient**: Phone number search
- **Date Range**: Start date, end date

### Statistics Displayed:
- 📊 Total Messages
- 🔧 Mock (Development Mode)
- ✅ Delivered
- ❌ Failed

---

## 🔎 Sample Queries

### Find all order confirmations
```javascript
db.notificationlogs.find({
  "metadata.source": "order_confirmation"
})
```

### Find failed notifications
```javascript
db.notificationlogs.find({
  status: "failed"
})
```

### Find notifications for specific order
```javascript
db.notificationlogs.find({
  "metadata.orderNumber": "ORD-20251211-ABC123"
})
```

### Find notifications sent today
```javascript
db.notificationlogs.find({
  createdAt: {
    $gte: ISODate("2025-12-11T00:00:00Z"),
    $lt: ISODate("2025-12-12T00:00:00Z")
  }
})
```

### Count notifications by status
```javascript
db.notificationlogs.aggregate([
  {
    $group: {
      _id: "$status",
      count: { $sum: 1 }
    }
  }
])
```

---

## 📁 File Locations

### Backend Files:
- **Model**: `server/models/NotificationLog.js`
- **Routes**: `server/routes/admin.js` (lines 228-305)
- **Mock Service**: `server/services/mockWhatsapp.js`

### Frontend Files:
- **HTML**: `client/admin-notifications.html`
- **JavaScript**: `client/js/admin-notifications.js`

---

## 🧪 Testing the Logs

### Test 1: Create an Order
1. Go to http://localhost:5000
2. Add products to cart
3. Checkout with phone: `9876543210`
4. Complete order
5. **Check**: Console shows notification
6. **Verify**: Log saved to `notificationlogs` collection

### Test 2: Update Order Status
1. Login as admin
2. Go to Orders page
3. Update an order status to "shipped"
4. **Check**: Console shows status update
5. **Verify**: New log in database

### Test 3: View in Admin UI
1. Go to http://localhost:5000/admin-notifications.html
2. See all logs in table
3. Click "👁️ View" to see full details
4. Apply filters to search

---

## 🎯 Quick Access URLs

| Resource | URL |
|----------|-----|
| Admin Notifications Page | http://localhost:5000/admin-notifications.html |
| API - All Logs | http://localhost:5000/api/admin/notifications/logs |
| API - Filtered Logs | http://localhost:5000/api/admin/notifications/logs?status=mock&limit=10 |
| MongoDB Compass | mongodb://localhost:27017/pep-retail |

---

## 📈 Log Retention

### Current Setup:
- ✅ Logs are **permanent** (no auto-deletion)
- ✅ Stored in MongoDB
- ✅ Indexed for fast queries
- ✅ Can be backed up with database

### Future Considerations:
- Add log rotation (delete logs older than X days)
- Export logs to file
- Archive old logs
- Set up log alerts

---

## 🔐 Security Notes

- Logs contain phone numbers (sensitive data)
- Only **admin users** can access logs
- API endpoints require authentication
- Use authorization middleware

---

## ✅ Verification Checklist

After sending a notification, verify:
- [ ] Message appears in console with formatting
- [ ] Log saved to `notificationlogs` collection
- [ ] Visible in admin notifications page
- [ ] Can filter/search logs
- [ ] Details modal shows full information
- [ ] Statistics update correctly

---

## 🎉 Summary

**Your notification logs are stored in:**
1. **Console** - Real-time viewing
2. **Database** - `pep-retail.notificationlogs` collection
3. **Admin UI** - http://localhost:5000/admin-notifications.html

Test it by creating an order and checking the admin notifications page!
