import "server-only";

import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY || "";

export const isStripeConfigured = Boolean(secretKey && secretKey.startsWith("sk_"));

export function getStripeClient(): Stripe {
  if (!secretKey) {
    throw new Error(
      "STRIPE_SECRET_KEY is not set in .env. Add your Stripe secret key and restart the server."
    );
  }
  return new Stripe(secretKey);
}

export const stripe = isStripeConfigured ? new Stripe(secretKey) : null;
