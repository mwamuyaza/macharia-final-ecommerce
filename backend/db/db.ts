/**
 * SMARTTECH ELECTRONICS - STANDALONE BACKEND DATABASE CONTROLLER
 * 
 * Manages database cache and updates securely with MongoDB Atlas.
 */

import { 
  Product, Service, Booking, Order, BlogPost, FAQ, 
  Testimonial, StoreSettings, Message, Subscriber, AuditLog, MediaPhoto 
} from '../types.js';
import { 
  initialProducts, initialServices, initialBlogPosts, 
  initialFAQs, initialTestimonials, initialSettings, initialPhotos 
} from './seedData.js';
import {
  connectMongoDB, getIsConnected,
  MongoProduct, MongoService, MongoBooking, MongoOrder, 
  MongoBlogPost, MongoFAQ, MongoTestimonial, MongoStoreSettings, 
  MongoMessage, MongoSubscriber, MongoAuditLog, MongoMediaPhoto
} from './mongoose.js';

// Runtime memory cache for high-speed reads (sub-millisecond response)
let cache = {
  products: [] as Product[],
  services: [] as Service[],
  bookings: [] as Booking[],
  orders: [] as Order[],
  blogs: [] as BlogPost[],
  faqs: [] as FAQ[],
  testimonials: [] as Testimonial[],
  settings: initialSettings as StoreSettings,
  messages: [] as Message[],
  subscribers: [] as Subscriber[],
  auditLogs: [] as AuditLog[],
  photos: [] as MediaPhoto[],
};

export const db = {
  /**
   * Connects to MongoDB Atlas and loads all collections into the memory cache.
   * If any standard collection is empty, it automatically seeds it.
   */
  init: async () => {
    const connected = await connectMongoDB();

    if (connected) {
      try {
        console.log('Loading database records from MongoDB Atlas...');
        
        // 1. Products
        const dbProducts = await MongoProduct.find().lean();
        if (dbProducts.length === 0) {
          console.log('Seeding initial products to MongoDB Atlas...');
          await MongoProduct.insertMany(initialProducts);
          cache.products = JSON.parse(JSON.stringify(initialProducts));
        } else {
          cache.products = JSON.parse(JSON.stringify(dbProducts));
        }

        // 2. Services
        const dbServices = await MongoService.find().lean();
        if (dbServices.length === 0) {
          console.log('Seeding initial services to MongoDB Atlas...');
          await MongoService.insertMany(initialServices);
          cache.services = JSON.parse(JSON.stringify(initialServices));
        } else {
          cache.services = JSON.parse(JSON.stringify(dbServices));
        }

        // 3. Bookings
        const dbBookings = await MongoBooking.find().lean();
        cache.bookings = JSON.parse(JSON.stringify(dbBookings));

        // 4. Orders
        const dbOrders = await MongoOrder.find().lean();
        cache.orders = JSON.parse(JSON.stringify(dbOrders));

        // 5. Blogs
        const dbBlogs = await MongoBlogPost.find().lean();
        if (dbBlogs.length === 0) {
          console.log('Seeding initial blogs to MongoDB Atlas...');
          await MongoBlogPost.insertMany(initialBlogPosts);
          cache.blogs = JSON.parse(JSON.stringify(initialBlogPosts));
        } else {
          cache.blogs = JSON.parse(JSON.stringify(dbBlogs));
        }

        // 6. FAQs
        const dbFAQs = await MongoFAQ.find().lean();
        if (dbFAQs.length === 0) {
          console.log('Seeding initial FAQs to MongoDB Atlas...');
          await MongoFAQ.insertMany(initialFAQs);
          cache.faqs = JSON.parse(JSON.stringify(initialFAQs));
        } else {
          cache.faqs = JSON.parse(JSON.stringify(dbFAQs));
        }

        // 7. Testimonials
        const dbTestimonials = await MongoTestimonial.find().lean();
        if (dbTestimonials.length === 0) {
          console.log('Seeding initial testimonials to MongoDB Atlas...');
          await MongoTestimonial.insertMany(initialTestimonials);
          cache.testimonials = JSON.parse(JSON.stringify(initialTestimonials));
        } else {
          cache.testimonials = JSON.parse(JSON.stringify(dbTestimonials));
        }

        // 8. Settings
        const dbSettings = await MongoStoreSettings.findOne().lean();
        if (!dbSettings) {
          console.log('Seeding initial store settings to MongoDB Atlas...');
          await MongoStoreSettings.create(initialSettings);
          cache.settings = JSON.parse(JSON.stringify(initialSettings));
        } else {
          cache.settings = JSON.parse(JSON.stringify(dbSettings));
        }

        // 9. Messages
        const dbMessages = await MongoMessage.find().lean();
        cache.messages = JSON.parse(JSON.stringify(dbMessages));

        // 10. Subscribers
        const dbSubscribers = await MongoSubscriber.find().lean();
        cache.subscribers = JSON.parse(JSON.stringify(dbSubscribers));

        // 11. Audit Logs
        const dbAuditLogs = await MongoAuditLog.find().sort({ timestamp: -1 }).limit(500).lean();
        cache.auditLogs = JSON.parse(JSON.stringify(dbAuditLogs));

        // 12. Media Photos
        const dbPhotos = await MongoMediaPhoto.find().lean();
        if (dbPhotos.length === 0) {
          console.log('Seeding initial photos to MongoDB Atlas...');
          await MongoMediaPhoto.insertMany(initialPhotos);
          cache.photos = JSON.parse(JSON.stringify(initialPhotos));
        } else {
          cache.photos = JSON.parse(JSON.stringify(dbPhotos));
        }

        console.log('✅ Standalone backend cache successfully loaded from MongoDB Atlas.');
      } catch (err) {
        console.error('❌ Failed to load MongoDB Atlas records into cache:', err);
      }
    } else {
      console.error('⚠️ MongoDB Atlas connection unavailable. Please set a valid MONGODB_URI.');
    }
  },

  // Products
  getProducts: () => cache.products,
  saveProducts: (products: Product[]) => {
    cache.products = products;
    if (getIsConnected()) {
      (async () => {
        try {
          await MongoProduct.deleteMany({});
          if (products.length > 0) {
            await MongoProduct.insertMany(products);
          }
        } catch (err) {
          console.error('MongoDB Atlas Sync Error [Products]:', err);
        }
      })();
    }
  },

  // Services
  getServices: () => cache.services,
  saveServices: (services: Service[]) => {
    cache.services = services;
    if (getIsConnected()) {
      (async () => {
        try {
          await MongoService.deleteMany({});
          if (services.length > 0) {
            await MongoService.insertMany(services);
          }
        } catch (err) {
          console.error('MongoDB Atlas Sync Error [Services]:', err);
        }
      })();
    }
  },

  // Bookings
  getBookings: () => cache.bookings,
  saveBookings: (bookings: Booking[]) => {
    cache.bookings = bookings;
    if (getIsConnected()) {
      (async () => {
        try {
          await MongoBooking.deleteMany({});
          if (bookings.length > 0) {
            await MongoBooking.insertMany(bookings);
          }
        } catch (err) {
          console.error('MongoDB Atlas Sync Error [Bookings]:', err);
        }
      })();
    }
  },

  // Orders
  getOrders: () => cache.orders,
  saveOrders: (orders: Order[]) => {
    cache.orders = orders;
    if (getIsConnected()) {
      (async () => {
        try {
          await MongoOrder.deleteMany({});
          if (orders.length > 0) {
            await MongoOrder.insertMany(orders);
          }
        } catch (err) {
          console.error('MongoDB Atlas Sync Error [Orders]:', err);
        }
      })();
    }
  },

  // Blog Posts
  getBlogs: () => cache.blogs,
  saveBlogs: (blogs: BlogPost[]) => {
    cache.blogs = blogs;
    if (getIsConnected()) {
      (async () => {
        try {
          await MongoBlogPost.deleteMany({});
          if (blogs.length > 0) {
            await MongoBlogPost.insertMany(blogs);
          }
        } catch (err) {
          console.error('MongoDB Atlas Sync Error [Blogs]:', err);
        }
      })();
    }
  },

  // FAQs
  getFAQs: () => cache.faqs,
  saveFAQs: (faqs: FAQ[]) => {
    cache.faqs = faqs;
    if (getIsConnected()) {
      (async () => {
        try {
          await MongoFAQ.deleteMany({});
          if (faqs.length > 0) {
            await MongoFAQ.insertMany(faqs);
          }
        } catch (err) {
          console.error('MongoDB Atlas Sync Error [FAQs]:', err);
        }
      })();
    }
  },

  // Testimonials
  getTestimonials: () => cache.testimonials,
  saveTestimonials: (testimonials: Testimonial[]) => {
    cache.testimonials = testimonials;
    if (getIsConnected()) {
      (async () => {
        try {
          await MongoTestimonial.deleteMany({});
          if (testimonials.length > 0) {
            await MongoTestimonial.insertMany(testimonials);
          }
        } catch (err) {
          console.error('MongoDB Atlas Sync Error [Testimonials]:', err);
        }
      })();
    }
  },

  // Settings
  getSettings: () => ({ ...initialSettings, ...cache.settings }),
  saveSettings: (settings: StoreSettings) => {
    cache.settings = settings;
    if (getIsConnected()) {
      (async () => {
        try {
          await MongoStoreSettings.deleteMany({});
          await MongoStoreSettings.create(settings);
        } catch (err) {
          console.error('MongoDB Atlas Sync Error [Settings]:', err);
        }
      })();
    }
  },

  // Contact Messages
  getMessages: () => cache.messages,
  saveMessages: (messages: Message[]) => {
    cache.messages = messages;
    if (getIsConnected()) {
      (async () => {
        try {
          await MongoMessage.deleteMany({});
          if (messages.length > 0) {
            await MongoMessage.insertMany(messages);
          }
        } catch (err) {
          console.error('MongoDB Atlas Sync Error [Messages]:', err);
        }
      })();
    }
  },

  // Newsletter Subscribers
  getSubscribers: () => cache.subscribers,
  saveSubscribers: (subscribers: Subscriber[]) => {
    cache.subscribers = subscribers;
    if (getIsConnected()) {
      (async () => {
        try {
          await MongoSubscriber.deleteMany({});
          if (subscribers.length > 0) {
            await MongoSubscriber.insertMany(subscribers);
          }
        } catch (err) {
          console.error('MongoDB Atlas Sync Error [Subscribers]:', err);
        }
      })();
    }
  },

  // Audit Logs
  getAuditLogs: () => cache.auditLogs,
  saveAuditLogs: (logs: AuditLog[]) => {
    cache.auditLogs = logs;
    if (getIsConnected()) {
      (async () => {
        try {
          await MongoAuditLog.deleteMany({});
          if (logs.length > 0) {
            await MongoAuditLog.insertMany(logs);
          }
        } catch (err) {
          console.error('MongoDB Atlas Sync Error [AuditLogs]:', err);
        }
      })();
    }
  },

  // Helper to add an audit log
  addAuditLog: (action: string, details: string, user: string = 'System') => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      action,
      details,
      user,
      timestamp: new Date().toISOString()
    };
    
    cache.auditLogs.unshift(newLog);
    cache.auditLogs = cache.auditLogs.slice(0, 500);
    
    if (getIsConnected()) {
      (async () => {
        try {
          await MongoAuditLog.create(newLog);
          const count = await MongoAuditLog.countDocuments();
          if (count > 500) {
            const oldestToKeep = await MongoAuditLog.find()
              .sort({ timestamp: -1 })
              .skip(500)
              .limit(1)
              .lean();
            if (oldestToKeep.length > 0) {
              await MongoAuditLog.deleteMany({ timestamp: { $lte: oldestToKeep[0].timestamp } });
            }
          }
        } catch (err) {
          console.error('MongoDB Atlas Sync Error [addAuditLog]:', err);
        }
      })();
    }
    
    return newLog;
  },

  // Media Photos
  getPhotos: () => cache.photos,
  savePhotos: (photos: MediaPhoto[]) => {
    cache.photos = photos;
    if (getIsConnected()) {
      (async () => {
        try {
          await MongoMediaPhoto.deleteMany({});
          if (photos.length > 0) {
            await MongoMediaPhoto.insertMany(photos);
          }
        } catch (err) {
          console.error('MongoDB Atlas Sync Error [MediaPhotos]:', err);
        }
      })();
    }
  }
};
