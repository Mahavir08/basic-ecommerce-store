/**
 * Discount service: generates and validates discount codes.
 * Every Nth order triggers a new discount code for the user.
 */

import { store } from '../store';
import { DiscountCode } from '../types';

/**
 * Check if current order qualifies for a discount code.
 * Generates one if it's the Nth order.
 * @returns Generated discount code if applicable, null otherwise
 */
export const checkAndGenerateDiscount = (userId: string): DiscountCode | null => {
  // Increment order count (this should be called AFTER order completion)
  store.orderCount++;

  // Check if this is an Nth order
  if (store.orderCount % store.DISCOUNT_EVERY_N_ORDERS === 0) {
    const code = store.generateDiscountCode();
    const discount: DiscountCode = {
      code,
      userId,
      percentOff: store.DISCOUNT_PERCENT,
      used: false,
      createdAt: new Date(),
    };

    store.discountCodes.set(code, discount);
    console.log(`[Discount] Generated code ${code} for user ${userId} (order #${store.orderCount})`);
    return discount;
  }

  return null;
};

/**
 * Validate a discount code for a user.
 * @returns Discount code if valid, null if invalid
 */
export const validateDiscountCode = (
  code: string,
  userId: string
): { valid: boolean; discount?: DiscountCode; error?: string } => {
  const discount = store.discountCodes.get(code);

  if (!discount) {
    return { valid: false, error: 'Invalid discount code' };
  }

  if (discount.used) {
    return { valid: false, error: 'Discount code already used' };
  }

  if (discount.userId !== userId) {
    return { valid: false, error: 'Discount code not valid for this account' };
  }

  return { valid: true, discount };
};

/**
 * Mark a discount code as used.
 */
export const markDiscountUsed = (code: string, orderId: string): void => {
  const discount = store.discountCodes.get(code);
  if (discount) {
    discount.used = true;
    discount.orderId = orderId;
    console.log(`[Discount] Code ${code} marked as used for order ${orderId}`);
  }
};

/**
 * Calculate discount amount from subtotal.
 */
export const calculateDiscountAmount = (subtotal: number, percentOff: number): number => {
  return Math.round(subtotal * (percentOff / 100));
};

/**
 * Get all discount codes for a user.
 */
export const getUserDiscountCodes = (userId: string): DiscountCode[] => {
  return Array.from(store.discountCodes.values()).filter(
    (discount) => discount.userId === userId
  );
};
