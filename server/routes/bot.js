const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const Customer = require('../models/Customer');
const jwt = require('jsonwebtoken');

// Bot endpoint to handle messages
router.post('/messages', async (req, res) => {
  try {
    const { text, from, conversation, token } = req.body;
    const userId = from?.id;
    const userMessage = text?.toLowerCase() || '';

    let response = {
      type: 'message',
      text: '',
      orders: null
    };

    // Check stock availability
    if (userMessage.includes('stock') || userMessage.includes('available')) {
      const productName = extractProductName(userMessage);
      
      // If no specific product name, show low stock products
      if (!productName) {
        const lowStockProducts = await Product.find({
          stock: { $lt: 10, $gt: 0 },
          isActive: true
        }).limit(5);
        
        const outOfStockProducts = await Product.find({
          stock: 0,
          isActive: true
        }).limit(5);
        
        if (lowStockProducts.length > 0 || outOfStockProducts.length > 0) {
          response.text = '📊 Current Stock Status:\n\n';
          
          if (lowStockProducts.length > 0) {
            response.text += '⚠️ LOW STOCK ITEMS:\n';
            lowStockProducts.forEach(p => {
              response.text += `• ${p.name} - Only ${p.stock} left (₹${p.price.toLocaleString('en-IN')})\n`;
            });
            response.text += '\n';
          }
          
          if (outOfStockProducts.length > 0) {
            response.text += '❌ OUT OF STOCK:\n';
            outOfStockProducts.forEach(p => {
              response.text += `• ${p.name} (₹${p.price.toLocaleString('en-IN')})\n`;
            });
          }
          
          response.text += '\nTo check a specific product, ask: "Is [product name] in stock?"';
        } else {
          response.text = '✅ All products are well stocked! Ask me about a specific product to get detailed stock information.';
        }
      } else {
        const products = await Product.find({
          name: { $regex: productName, $options: 'i' },
          isActive: true
        }).limit(3);
        
        if (products.length > 0) {
          response.text = products.map(product => {
            let stockStatus = '';
            if (product.stock === 0) {
              stockStatus = '❌ OUT OF STOCK';
            } else if (product.stock < 10) {
              stockStatus = `⚠️ LOW STOCK - Only ${product.stock} left!`;
            } else {
              stockStatus = `✅ IN STOCK - ${product.stock} available`;
            }
            
            return `${product.name}\n` +
                   `Stock: ${stockStatus}\n` +
                   `Price: ₹${product.price.toLocaleString('en-IN')}\n` +
                   `SKU: ${product.sku}\n` +
                   `Category: ${product.category}`;
          }).join('\n\n');
        } else {
          response.text = `Sorry, I couldn't find a product matching "${productName}". Can you try a different name?`;
        }
      }
    }
    // Check order status - also trigger on just "status" keyword
    else if ((userMessage.includes('order') && (userMessage.includes('status') || userMessage.includes('track'))) || 
             (userMessage.includes('status') && !userMessage.includes('stock'))) {
      // Check if user provided authentication token
      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          const customerId = decoded.userId;
          
          // Check if specific order number mentioned
          const orderNumber = extractOrderNumber(userMessage);
          
          if (orderNumber) {
            // Find specific order
            const order = await Order.findOne({ 
              orderNumber: orderNumber,
              customer: customerId 
            });
            
            if (order) {
              response.text = `📦 Order ${order.orderNumber}:\n\n` +
                            `Status: ${order.orderStatus.toUpperCase()}\n` +
                            `Payment: ${order.paymentStatus.toUpperCase()}\n` +
                            `Total: ₹${order.total.toLocaleString('en-IN')}\n` +
                            `Items: ${order.items.length} item(s)\n` +
                            `Placed: ${new Date(order.createdAt).toLocaleDateString()}\n` +
                            `\nOrder Details:\n` +
                            order.items.map((item, idx) => 
                              `${idx + 1}. ${item.name} x${item.quantity} - ₹${item.subtotal.toLocaleString('en-IN')}`
                            ).join('\n');
              
              if (order.trackingNumber) {
                response.text += `\n\nTracking Number: ${order.trackingNumber}`;
              }
              
              if (order.shippingAddress) {
                response.text += `\n\nShipping Address:\n${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}`;
              }
              
              response.orders = [order];
            } else {
              response.text = `I couldn't find order ${orderNumber} in your account. Please check the order number and try again.`;
            }
          } else {
            // Show all recent orders
            const orders = await Order.find({ customer: customerId })
              .sort({ createdAt: -1 })
              .limit(5);
            
            if (orders.length > 0) {
              response.text = `📦 You have ${orders.length} recent order(s):\n\n`;
              orders.forEach((order, idx) => {
                response.text += `${idx + 1}. Order ${order.orderNumber}\n`;
                response.text += `   Status: ${order.orderStatus.toUpperCase()}\n`;
                response.text += `   Payment: ${order.paymentStatus.toUpperCase()}\n`;
                response.text += `   Total: ₹${order.total.toLocaleString('en-IN')}\n`;
                response.text += `   Date: ${new Date(order.createdAt).toLocaleDateString()}\n`;
                if (order.trackingNumber) {
                  response.text += `   Tracking: ${order.trackingNumber}\n`;
                }
                response.text += `\n`;
              });
              response.text += `\nTo see details of a specific order, mention the order number (e.g., "status ORD-123-456")`;
              response.orders = orders;
            } else {
              response.text = 'You don\'t have any orders yet. Start shopping to create your first order!';
            }
          }
        } catch (error) {
          console.error('Token verification error:', error);
          response.text = 'Please log in to check your order status. Visit "My Orders" section after logging in.';
        }
      } else {
        response.text = 'To check your order status, please log in to your account first. ' +
                       'You can view all your orders in the "My Orders" section.';
      }
    }
    // Product search
    else if (userMessage.includes('find') || userMessage.includes('search') || userMessage.includes('show me')) {
      const category = extractCategory(userMessage);
      if (category) {
        const products = await Product.find({ 
          category: { $regex: category, $options: 'i' },
          isActive: true 
        }).limit(5);
        
        if (products.length > 0) {
          response.text = `Here are some ${category} products:\n\n` +
                         products.map(p => {
                           const stockInfo = p.stock === 0 ? '(Out of Stock)' : 
                                           p.stock < 10 ? `(${p.stock} left)` : 
                                           '(In Stock)';
                           return `• ${p.name} - ₹${p.price.toLocaleString('en-IN')} ${stockInfo}`;
                         }).join('\n');
        } else {
          response.text = `Sorry, no ${category} products found.`;
        }
      } else {
        const categories = await Product.distinct('category', { isActive: true });
        response.text = `We have products in these categories: ${categories.join(', ')}. Which one interests you?`;
      }
    }
    // Price inquiry
    else if (userMessage.includes('price') || userMessage.includes('cost') || userMessage.includes('how much')) {
      const productName = extractProductName(userMessage);
      if (productName) {
        const products = await Product.find({
          name: { $regex: productName, $options: 'i' },
          isActive: true
        }).limit(3);
        
        if (products.length > 0) {
          response.text = products.map(p => {
            const stockInfo = p.stock === 0 ? '❌ Out of Stock' : 
                            p.stock < 10 ? `⚠️ Only ${p.stock} left` : 
                            `✅ ${p.stock} in stock`;
            const priceText = `${p.name}: ₹${p.price.toLocaleString('en-IN')}${p.compareAtPrice ? ` (was ₹${p.compareAtPrice.toLocaleString('en-IN')})` : ''}`;
            return `${priceText}\n${stockInfo}`;
          }).join('\n\n');
        } else {
          response.text = `Sorry, I couldn't find pricing for "${productName}".`;
        }
      } else {
        response.text = 'Which product would you like to know the price of?';
      }
    }
    // Greeting
    else if (userMessage.includes('hello') || userMessage.includes('hi') || userMessage.includes('hey')) {
      response.text = 'Hello! 👋 I\'m your PEP Auto Retail assistant. I can help you with:\n' +
                     '• Check vehicle and parts availability\n' +
                     '• Find cars and accessories by category\n' +
                     '• Get pricing information\n' +
                     '• Answer questions about orders\n\n' +
                     'What would you like to know?';
    }
    // Help
    else if (userMessage.includes('help')) {
      response.text = 'I can assist you with:\n' +
                     '• "Is [vehicle/part name] in stock?"\n' +
                     '• "Show me SUVs" or "Show me tires"\n' +
                     '• "What\'s the price of [vehicle/part]?"\n' +
                     '• "Check my order status"\n\n' +
                     'Just ask me anything!';
    }
    // Default response
    else {
      response.text = 'I\'m here to help! You can ask me about:\n' +
                     '• Vehicle availability: "Is Toyota Camry in stock?"\n' +
                     '• Browse products: "Show me SUVs" or "Show me tires"\n' +
                     '• Pricing: "How much is the Honda CR-V?"\n' +
                     '• Orders: "Track my order"\n\n' +
                     'What would you like to know?';
    }

    res.json(response);
  } catch (error) {
    console.error('Bot error:', error);
    res.json({
      type: 'message',
      text: 'Sorry, I encountered an error. Please try again or contact our support team.'
    });
  }
});

function extractProductName(message) {
  // Remove common query words but keep product names
  let cleanMessage = message
    .replace(/check|is|are|the|in|stock|available|price|cost|how much|of|for|a|an|\?/gi, '')
    .trim();
  
  // If the cleaned message is empty or too short, return null
  if (!cleanMessage || cleanMessage.length < 2) {
    return null;
  }
  
  return cleanMessage;
}

function extractOrderNumber(message) {
  const match = message.match(/ORD-\d+-\d+/i);
  return match ? match[0] : null;
}

function extractCategory(message) {
  const categories = ['sedans', 'suvs', 'trucks', 'sports cars', 'electric vehicles', 'luxury cars', 
                     'car parts', 'tires', 'car audio', 'interior accessories', 'exterior accessories', 
                     'performance parts', 'maintenance'];
  for (const category of categories) {
    if (message.includes(category)) {
      return category;
    }
  }
  return null;
}

router.get('/messages', (req, res) => {
  res.status(200).send('Bot is running');
});

module.exports = router;
