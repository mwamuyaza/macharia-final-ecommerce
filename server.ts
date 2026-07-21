/**
 * SMARTTECH ELECTRONICS - STANDALONE EXPRESS BACKEND SERVER FOR RENDER
 * 
 * Production-ready REST API server connecting directly to MongoDB Atlas.
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { db } from './src/db/db';
import { Product, Booking, Order, BlogPost, FAQ, StoreSettings, Message, Subscriber, MediaPhoto } from './src/types';

// Load environment variables from .env file in production / local dev
dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Configure CORS for security and cross-origin access (e.g. from Netlify)
app.use(cors({
  origin: '*', // For production, replace with your specific Netlify frontend URL
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Request size limits for high-res photo uploads (Base64 encoded)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve custom uploaded photos statically
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Simple role-based admin check
const authenticateAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. Authorization header missing.' });
  }
  const token = authHeader.split(' ')[1];
  if (token === 'smarttech-admin-token-super') {
    (req as any).user = { role: 'SUPER_ADMIN', username: 'Gathoni' };
    next();
  } else {
    res.status(403).json({ error: 'Invalid or expired administrative token.' });
  }
};

// -------------------------------------------------------------
// REST API ROUTES (/api/v1)
// -------------------------------------------------------------

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// --- Authentication ---
app.post('/api/v1/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  if ((username === 'admin' || username === 'gathonimash@gmail.com') && password === 'admin123') {
    db.addAuditLog('Admin Login', 'Administrator logged in successfully', username);
    return res.json({
      token: 'smarttech-admin-token-super',
      user: {
        username: 'Gathoni',
        email: 'gathonimash@gmail.com',
        role: 'SUPER_ADMIN'
      }
    });
  }
  
  db.addAuditLog('Admin Login Failed', `Failed login attempt for username: ${username}`, 'Visitor');
  return res.status(401).json({ error: 'Invalid administrative username or password.' });
});

// --- Settings ---
app.get('/api/v1/settings', (req, res) => {
  res.json(db.getSettings());
});

app.put('/api/v1/settings', authenticateAdmin, (req, res) => {
  const currentSettings = db.getSettings();
  const updated = { ...currentSettings, ...req.body } as StoreSettings;
  db.saveSettings(updated);
  db.addAuditLog('Update Settings', 'Business/SEO store configurations updated', (req as any).user.username);
  res.json(updated);
});

// --- Products ---
app.get('/api/v1/products', (req, res) => {
  const products = db.getProducts();
  const { category, search, sort } = req.query;
  
  let filtered = [...products];
  
  if (category && category !== 'All' && category !== 'All Products') {
    filtered = filtered.filter(p => p.category.toLowerCase() === String(category).toLowerCase());
  }
  
  if (search) {
    const term = String(search).toLowerCase();
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(term) || 
      p.description.toLowerCase().includes(term) ||
      p.tags.some(t => t.toLowerCase().includes(term))
    );
  }
  
  if (sort) {
    if (sort === 'price-low') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-high') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sort === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    }
  }
  
  res.json(filtered);
});

app.post('/api/v1/products', authenticateAdmin, (req, res) => {
  const products = db.getProducts();
  const newProduct: Product = {
    id: `prod-${Date.now()}`,
    name: req.body.name,
    description: req.body.description,
    category: req.body.category,
    price: Number(req.body.price),
    originalPrice: req.body.originalPrice ? Number(req.body.originalPrice) : undefined,
    stock: Number(req.body.stock),
    image: req.body.image || 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=800',
    rating: req.body.rating ? Number(req.body.rating) : 5,
    tags: Array.isArray(req.body.tags) ? req.body.tags : []
  };
  
  products.push(newProduct);
  db.saveProducts(products);
  db.addAuditLog('Add Product', `Product created: ${newProduct.name}`, (req as any).user.username);
  res.status(201).json(newProduct);
});

app.put('/api/v1/products/:id', authenticateAdmin, (req, res) => {
  const products = db.getProducts();
  const index = products.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Product not found.' });
  
  const updatedProduct = {
    ...products[index],
    ...req.body,
    price: req.body.price !== undefined ? Number(req.body.price) : products[index].price,
    stock: req.body.stock !== undefined ? Number(req.body.stock) : products[index].stock,
    rating: req.body.rating !== undefined ? Number(req.body.rating) : products[index].rating,
  };
  
  products[index] = updatedProduct;
  db.saveProducts(products);
  db.addAuditLog('Update Product', `Product updated: ${updatedProduct.name}`, (req as any).user.username);
  res.json(updatedProduct);
});

app.delete('/api/v1/products/:id', authenticateAdmin, (req, res) => {
  const products = db.getProducts();
  const index = products.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Product not found.' });
  
  const deletedName = products[index].name;
  products.splice(index, 1);
  db.saveProducts(products);
  db.addAuditLog('Delete Product', `Product deleted: ${deletedName}`, (req as any).user.username);
  res.json({ message: 'Product deleted successfully.' });
});

// --- Services ---
app.get('/api/v1/services', (req, res) => {
  res.json(db.getServices());
});

// --- Bookings (CCTV, Solar, Repairs) ---
app.get('/api/v1/bookings', authenticateAdmin, (req, res) => {
  res.json(db.getBookings());
});

app.post('/api/v1/bookings', (req, res) => {
  const { serviceId, serviceName, customerName, customerEmail, customerPhone, date, time, notes, address, amount } = req.body;
  
  if (!customerName || !customerPhone || !date || !time || !serviceName) {
    return res.status(400).json({ error: 'Missing required booking fields.' });
  }
  
  const bookings = db.getBookings();
  const newBooking: Booking = {
    id: `book-${Date.now()}`,
    serviceId: serviceId || 'custom',
    serviceName,
    customerName,
    customerEmail: customerEmail || '',
    customerPhone,
    date,
    time,
    notes,
    address,
    status: 'pending',
    amount: Number(amount) || 0,
    paymentStatus: 'pending',
    createdAt: new Date().toISOString()
  };
  
  bookings.push(newBooking);
  db.saveBookings(bookings);
  
  db.addAuditLog('New Service Booking', `Service booked: ${serviceName} by ${customerName} (${customerPhone})`);
  res.status(201).json(newBooking);
});

app.put('/api/v1/bookings/:id', authenticateAdmin, (req, res) => {
  const bookings = db.getBookings();
  const index = bookings.findIndex(b => b.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Booking not found.' });
  
  const updatedBooking = { ...bookings[index], ...req.body };
  bookings[index] = updatedBooking;
  db.saveBookings(bookings);
  
  db.addAuditLog('Update Booking', `Booking status changed to ${updatedBooking.status} for ${updatedBooking.customerName}`, (req as any).user.username);
  res.json(updatedBooking);
});

// --- Orders & Shopping Cart Checkouts ---
app.get('/api/v1/orders', authenticateAdmin, (req, res) => {
  res.json(db.getOrders());
});

app.post('/api/v1/orders', (req, res) => {
  const { items, customerName, customerEmail, customerPhone, address, notes, total, paymentMethod, paymentPhone } = req.body;
  
  if (!items || !Array.isArray(items) || items.length === 0 || !customerName || !customerPhone || !address) {
    return res.status(400).json({ error: 'Incomplete cart checkout parameters.' });
  }
  
  const orders = db.getOrders();
  const orderId = `ord-${Date.now()}`;
  
  // Deduct stock levels on purchase
  const products = db.getProducts();
  items.forEach(item => {
    const prod = products.find(p => p.id === item.productId);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - item.quantity);
    }
  });
  db.saveProducts(products);
  
  const newOrder: Order = {
    id: orderId,
    items,
    customerName,
    customerEmail: customerEmail || '',
    customerPhone,
    address,
    notes,
    total: Number(total),
    paymentMethod,
    paymentPhone: paymentPhone || customerPhone,
    status: 'pending',
    paymentStatus: 'pending',
    createdAt: new Date().toISOString()
  };
  
  // If payment is MPesa, simulate STK push initialization
  if (paymentMethod === 'mpesa') {
    newOrder.mpesaCheckoutId = `ws_CO_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    db.addAuditLog('MPesa STK Initiated', `STK Push of KES ${total} sent to ${newOrder.paymentPhone} for Order ${orderId}`);
  } else {
    db.addAuditLog('Cash Order Created', `Order ${orderId} created for ${customerName}, total: KES ${total}`);
  }
  
  orders.push(newOrder);
  db.saveOrders(orders);
  
  res.status(201).json(newOrder);
});

// Simulate MPesa Webhook / Instant Callback
app.post('/api/v1/orders/:id/simulate-mpesa-callback', (req, res) => {
  const orders = db.getOrders();
  const index = orders.findIndex(o => o.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Order not found.' });
  
  orders[index].paymentStatus = 'paid';
  orders[index].status = 'processing';
  db.saveOrders(orders);
  
  db.addAuditLog('MPesa Payment Received', `STK Push cleared! KES ${orders[index].total} received from ${orders[index].paymentPhone} for Order ${orders[index].id}`);
  res.json({ success: true, order: orders[index] });
});

app.put('/api/v1/orders/:id', authenticateAdmin, (req, res) => {
  const orders = db.getOrders();
  const index = orders.findIndex(o => o.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Order not found.' });
  
  const updatedOrder = { ...orders[index], ...req.body };
  orders[index] = updatedOrder;
  db.saveOrders(orders);
  
  db.addAuditLog('Update Order', `Order ${updatedOrder.id} status: ${updatedOrder.status}, payment: ${updatedOrder.paymentStatus}`, (req as any).user.username);
  res.json(updatedOrder);
});

// --- Photos & Media Gallery CMS ---
app.get('/api/v1/media', (req, res) => {
  res.json(db.getPhotos());
});

app.post('/api/v1/media', authenticateAdmin, (req, res) => {
  try {
    const { name, data, title, description, category, url } = req.body;
    let fileUrl = url;

    // Handle file uploads (Base64 data)
    if (data) {
      // Extract binary from data URL if needed
      const matches = data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      let fileBuffer;
      const safeName = name || 'uploaded_photo.png';

      if (matches && matches.length === 3) {
        fileBuffer = Buffer.from(matches[2], 'base64');
      } else {
        fileBuffer = Buffer.from(data, 'base64');
      }

      const cleanFilename = `${Date.now()}-${safeName.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`;
      fs.writeFileSync(path.join(uploadsDir, cleanFilename), fileBuffer);
      fileUrl = `/uploads/${cleanFilename}`;
    }

    if (!fileUrl) {
      return res.status(400).json({ error: 'Please provide either a photo file or an image URL.' });
    }

    const photos = db.getPhotos();
    const newPhoto: MediaPhoto = {
      id: `photo-${Date.now()}`,
      url: fileUrl,
      title: title || 'New Gallery Photo',
      description: description || '',
      category: category || 'General',
      uploadedAt: new Date().toISOString()
    };

    photos.unshift(newPhoto);
    db.savePhotos(photos);

    db.addAuditLog('Add Media Photo', `Photo uploaded: ${newPhoto.title}`, (req as any).user.username);
    res.status(201).json(newPhoto);
  } catch (err: any) {
    console.error('Photo upload error:', err);
    res.status(500).json({ error: `Failed to upload photo: ${err.message}` });
  }
});

app.delete('/api/v1/media/:id', authenticateAdmin, (req, res) => {
  try {
    const photos = db.getPhotos();
    const index = photos.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Photo not found.' });
    }

    const deletedPhoto = photos[index];
    photos.splice(index, 1);
    db.savePhotos(photos);

    // Try deleting the local file if it resides in /uploads
    if (deletedPhoto.url.startsWith('/uploads/')) {
      const filePath = path.join(process.cwd(), deletedPhoto.url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    db.addAuditLog('Delete Media Photo', `Photo deleted: ${deletedPhoto.title}`, (req as any).user.username);
    res.json({ message: 'Photo deleted successfully.' });
  } catch (err: any) {
    console.error('Photo deletion error:', err);
    res.status(500).json({ error: `Failed to delete photo: ${err.message}` });
  }
});

app.put('/api/v1/media/:id', authenticateAdmin, (req, res) => {
  try {
    const photos = db.getPhotos();
    const index = photos.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Photo not found.' });
    }

    const updatedPhoto = {
      ...photos[index],
      ...req.body
    };

    photos[index] = updatedPhoto;
    db.savePhotos(photos);

    db.addAuditLog('Update Media Photo', `Photo updated: ${updatedPhoto.title}`, (req as any).user.username);
    res.json(updatedPhoto);
  } catch (err: any) {
    console.error('Photo update error:', err);
    res.status(500).json({ error: `Failed to update photo: ${err.message}` });
  }
});

// --- Blog Posts ---
app.get('/api/v1/blogs', (req, res) => {
  res.json(db.getBlogs());
});

app.post('/api/v1/blogs', authenticateAdmin, (req, res) => {
  const blogs = db.getBlogs();
  const newPost: BlogPost = {
    id: `blog-${Date.now()}`,
    title: req.body.title,
    content: req.body.content,
    excerpt: req.body.excerpt || req.body.content.substring(0, 150) + '...',
    category: req.body.category || 'General',
    author: (req as any).user.username,
    date: new Date().toISOString().split('T')[0],
    image: req.body.image || 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&q=80&w=800',
    readTime: `${Math.ceil(req.body.content.split(' ').length / 200)} min read`
  };
  
  blogs.unshift(newPost);
  db.saveBlogs(blogs);
  db.addAuditLog('Create Blog', `Blog posted: ${newPost.title}`, (req as any).user.username);
  res.status(201).json(newPost);
});

app.put('/api/v1/blogs/:id', authenticateAdmin, (req, res) => {
  try {
    const blogs = db.getBlogs();
    const index = blogs.findIndex(b => b.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Blog post not found.' });
    }

    const updatedPost = {
      ...blogs[index],
      ...req.body,
      readTime: req.body.content ? `${Math.ceil(req.body.content.split(' ').length / 200)} min read` : blogs[index].readTime
    };

    blogs[index] = updatedPost;
    db.saveBlogs(blogs);

    db.addAuditLog('Update Blog', `Blog post updated: ${updatedPost.title}`, (req as any).user.username);
    res.json(updatedPost);
  } catch (err: any) {
    console.error('Blog post update error:', err);
    res.status(500).json({ error: `Failed to update blog post: ${err.message}` });
  }
});

app.delete('/api/v1/blogs/:id', authenticateAdmin, (req, res) => {
  try {
    const blogs = db.getBlogs();
    const index = blogs.findIndex(b => b.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Blog post not found.' });
    }

    const deletedTitle = blogs[index].title;
    blogs.splice(index, 1);
    db.saveBlogs(blogs);

    db.addAuditLog('Delete Blog', `Blog post deleted: ${deletedTitle}`, (req as any).user.username);
    res.json({ message: 'Blog post deleted successfully.' });
  } catch (err: any) {
    console.error('Blog post deletion error:', err);
    res.status(500).json({ error: `Failed to delete blog post: ${err.message}` });
  }
});

// --- FAQs ---
app.get('/api/v1/faqs', (req, res) => {
  res.json(db.getFAQs());
});

app.post('/api/v1/faqs', authenticateAdmin, (req, res) => {
  const faqs = db.getFAQs();
  const newFAQ: FAQ = {
    id: `faq-${Date.now()}`,
    question: req.body.question,
    answer: req.body.answer,
    category: req.body.category || 'General'
  };
  faqs.push(newFAQ);
  db.saveFAQs(faqs);
  db.addAuditLog('Add FAQ', `FAQ created: ${newFAQ.question}`, (req as any).user.username);
  res.status(201).json(newFAQ);
});

// --- Testimonials ---
app.get('/api/v1/testimonials', (req, res) => {
  res.json(db.getTestimonials());
});

// --- Contact Form Submissions ---
app.get('/api/v1/messages', authenticateAdmin, (req, res) => {
  res.json(db.getMessages());
});

app.post('/api/v1/messages', (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !phone || !message) {
    return res.status(400).json({ error: 'Missing required message parameters.' });
  }
  
  const messages = db.getMessages();
  const newMessage: Message = {
    id: `msg-${Date.now()}`,
    name,
    email: email || '',
    phone,
    subject: subject || 'General Inquiry',
    message,
    status: 'unread',
    createdAt: new Date().toISOString()
  };
  
  messages.push(newMessage);
  db.saveMessages(messages);
  
  db.addAuditLog('New Contact Message', `Contact query received from ${name} (${phone})`);
  res.status(201).json(newMessage);
});

app.put('/api/v1/messages/:id', authenticateAdmin, (req, res) => {
  const messages = db.getMessages();
  const index = messages.findIndex(m => m.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Message not found.' });
  
  messages[index].status = req.body.status || messages[index].status;
  db.saveMessages(messages);
  res.json(messages[index]);
});

// --- Newsletter Subscribers ---
app.get('/api/v1/subscribers', authenticateAdmin, (req, res) => {
  res.json(db.getSubscribers());
});

app.post('/api/v1/subscribers', (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  
  const subscribers = db.getSubscribers();
  const exists = subscribers.some(s => s.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.json({ message: 'You are already subscribed!' });
  }
  
  const newSubscriber: Subscriber = {
    id: `sub-${Date.now()}`,
    email,
    createdAt: new Date().toISOString()
  };
  
  subscribers.push(newSubscriber);
  db.saveSubscribers(subscribers);
  
  db.addAuditLog('Newsletter Subscription', `Subscribed user: ${email}`);
  res.status(201).json({ message: 'Subscription successful! Thank you.' });
});

// --- Audit Logs ---
app.get('/api/v1/audit-logs', authenticateAdmin, (req, res) => {
  res.json(db.getAuditLogs());
});

// --- Admin Panel Summary Statistics ---
app.get('/api/v1/admin/stats', authenticateAdmin, (req, res) => {
  const products = db.getProducts();
  const bookings = db.getBookings();
  const orders = db.getOrders();
  const subscribers = db.getSubscribers();
  const messages = db.getMessages();
  
  // Financial stats
  const paidOrdersTotal = orders.filter(o => o.paymentStatus === 'paid').reduce((sum, o) => sum + o.total, 0);
  const paidBookingsTotal = bookings.filter(b => b.paymentStatus === 'paid').reduce((sum, b) => sum + b.amount, 0);
  const totalRevenue = paidOrdersTotal + paidBookingsTotal;
  
  // Pending lists
  const pendingBookingsCount = bookings.filter(b => b.status === 'pending').length;
  const pendingOrdersCount = orders.filter(o => o.status === 'pending').length;
  const unreadMessagesCount = messages.filter(m => m.status === 'unread').length;
  const lowStockCount = products.filter(p => p.stock < 5).length;
  
  res.json({
    totalRevenue,
    paidOrdersTotal,
    paidBookingsTotal,
    pendingBookingsCount,
    pendingOrdersCount,
    unreadMessagesCount,
    lowStockCount,
    subscribersCount: subscribers.length,
    totalProducts: products.length,
    totalBookings: bookings.length,
    totalOrders: orders.length
  });
});

// --- AI Diagnostic Troubleshooting Gate (Powered by Gemini) ---
app.post('/api/v1/ai/troubleshoot', async (req, res) => {
  const { problem, deviceType } = req.body;
  if (!problem) {
    return res.status(400).json({ error: 'Please specify the problem or symptom you are facing.' });
  }
  
  const settings = db.getSettings();
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    db.addAuditLog('AI Diagnostic Request (Offline Fallback)', `Troubleshot: ${deviceType || 'Unknown'} - "${problem.substring(0, 50)}..."`);
    
    let diagnostics = '';
    const textLower = problem.toLowerCase();
    if (textLower.includes('cctv') || textLower.includes('camera') || textLower.includes('offline') || textLower.includes('feed')) {
      diagnostics = settings.aiFallbackCctv;
    } else if (textLower.includes('tv') || textLower.includes('backlight') || textLower.includes('dark') || textLower.includes('blue') || textLower.includes('sound')) {
      diagnostics = settings.aiFallbackTv;
    } else if (textLower.includes('solar') || textLower.includes('inverter') || textLower.includes('battery') || textLower.includes('blackout')) {
      diagnostics = settings.aiFallbackSolar;
    } else if (textLower.includes('fridge') || textLower.includes('cooling') || textLower.includes('click') || textLower.includes('freezer')) {
      diagnostics = settings.aiFallbackFridge;
    } else {
      diagnostics = settings.aiFallbackGeneral;
    }
    
    return res.json({ diagnostics });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    db.addAuditLog('AI Diagnostic Request (Live Gemini)', `Troubleshot: ${deviceType || 'Electronics'} - "${problem.substring(0, 50)}..."`);
    
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `User is having this issue with their electronic device: "${problem}". Device Category: "${deviceType || 'Electronics'}".`,
      config: {
        systemInstruction: settings.aiSystemInstruction
      }
    });
    
    res.json({ diagnostics: response.text });
  } catch (error: any) {
    console.error('Gemini API call failed:', error);
    res.status(500).json({ error: 'Failed to generate AI diagnostic report.' });
  }
});

// Start server
async function start() {
  try {
    await db.init();
    
    // Integrate Vite as middleware for development, ensuring the production flow is also handled
    if (process.env.NODE_ENV !== "production") {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.join(process.cwd(), 'dist');
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 SmartTech Production API Server is running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to boot backend server:', err);
    process.exit(1);
  }
}

start();
