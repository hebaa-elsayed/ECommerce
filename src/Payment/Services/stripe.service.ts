import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private stripe = new Stripe(process.env.STRIPE_CLIENT_SECRET_KEY as string);

  createCheckoutSession({
    line_items = [],
    customer_email = '',
    metadata = {},
    discounts = [],
  }: Stripe.Checkout.SessionCreateParams) {
    return this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      success_url: 'http://localhost:5000/success',
      cancel_url: 'http://localhost:5000/cancel',
      line_items,
      customer_email,
      metadata,
      discounts,
    });
  }

  async createCoupon({
    name,
    amount_off,
    currency,
    percent_off,
  }: Stripe.CouponCreateParams) {
    return await this.stripe.coupons.create({
      name,
      amount_off,
      currency,
      percent_off,
    });
  }

  async refundPayment(
    paymentIntentId: string,
    reason: Stripe.RefundCreateParams['reason'],
  ) {
    return await this.stripe.refunds.create({
      payment_intent: paymentIntentId,
      reason,
    });
  }
}
