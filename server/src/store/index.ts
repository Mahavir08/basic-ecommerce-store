/**
 * In-memory data store for the e-commerce application.
 * All data is stored in Maps for O(1) lookups.
 * Data is lost on server restart (intentional for this demo).
 */

import { User, Product, CartItem, Order, DiscountCode } from "../types";

// In-memory data store
class Store {
  // User storage - keyed by user ID
  users: Map<string, User> = new Map();

  // Email to user ID mapping for login lookups
  emailToUserId: Map<string, string> = new Map();

  // Product catalog - keyed by product ID
  products: Map<string, Product> = new Map();

  // User carts - keyed by user ID
  carts: Map<string, CartItem[]> = new Map();

  // Orders - keyed by order ID
  orders: Map<string, Order> = new Map();

  // Discount codes - keyed by code string
  discountCodes: Map<string, DiscountCode> = new Map();

  // Global order counter for nth order discount logic
  orderCount: number = 0;

  // Config: every Nth order gets a discount
  readonly DISCOUNT_EVERY_N_ORDERS = 5;
  readonly DISCOUNT_PERCENT = 10;

  constructor() {
    this.seedProducts();
  }

  /**
   * Seed initial product catalog with sample data.
   */
  private seedProducts(): void {
    const sampleProducts: Omit<Product, "id">[] = [
      {
        name: "Wireless Headphones",
        description:
          "Premium noise-cancelling wireless headphones with 30hr battery life",
        price: 19999, // $199.99
        image:
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
        stock: 50,
      },
      {
        name: "Smart Watch",
        description:
          "Fitness tracking smartwatch with heart rate monitor and GPS",
        price: 29999, // $299.99
        image:
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
        stock: 30,
      },
      {
        name: "Laptop Stand",
        description: "Ergonomic aluminum laptop stand with adjustable height",
        price: 4999, // $49.99
        image:
          "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400",
        stock: 100,
      },
      {
        name: "Mechanical Keyboard",
        description: "RGB mechanical gaming keyboard with Cherry MX switches",
        price: 14999, // $149.99
        image:
          "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=400",
        stock: 40,
      },
      {
        name: "USB-C Hub",
        description: "7-in-1 USB-C hub with HDMI, SD card, and USB 3.0 ports",
        price: 5999, // $59.99
        image:
          "https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?w=400",
        stock: 75,
      },
      {
        name: "Wireless Mouse",
        description:
          "Ergonomic wireless mouse with adjustable DPI and silent clicks",
        price: 3999, // $39.99
        image:
          "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400",
        stock: 60,
      },
      {
        name: "Monitor Light Bar",
        description: "LED monitor light bar with adjustable color temperature",
        price: 7999, // $79.99
        image:
          "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=400",
        stock: 45,
      },
      {
        name: "Webcam HD",
        description: "1080p HD webcam with auto-focus and built-in microphone",
        price: 8999, // $89.99
        image:
          "https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=400",
        stock: 35,
      },
      {
        name: "Smart Fitness Watch",
        description:
          "Water-resistant fitness smartwatch with heart rate monitoring and GPS tracking",
        price: 12999, // $129.99
        image:
          "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400",
        stock: 35,
      },
      {
        name: "Mechanical Gaming Keyboard",
        description:
          "RGB backlit mechanical keyboard with blue switches and aluminum frame",
        price: 7499, // $74.99
        image:
          "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400",
        stock: 60,
      },
    ];

    sampleProducts.forEach((product, index) => {
      const id = `prod_${index + 1}`;
      this.products.set(id, { ...product, id });
    });

    console.log(`[Store] Seeded ${this.products.size} products`);
  }

  /**
   * Generate a unique ID with optional prefix.
   */
  generateId(prefix: string = ""): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `${prefix}${timestamp}${random}`;
  }

  /**
   * Generate a unique discount code.
   */
  generateDiscountCode(): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "DISCOUNT-";
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
}

// Singleton instance
export const store = new Store();
