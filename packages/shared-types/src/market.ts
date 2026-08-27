import { z } from 'zod';
import { PlayerCardDTOSchema } from './entities.js';

export const MarketListingSchema = z.object({
  id: z.string(),
  sellerUserId: z.string(),
  sellerUsername: z.string().optional(),
  userCardId: z.string(),
  masterCardId: z.string(),
  startPrice: z.number().int().min(100),
  buyNowPrice: z.number().int().min(100),
  highestBid: z.number().int(),
  status: z.enum(['ACTIVE', 'SOLD', 'EXPIRED', 'CANCELLED']),
  expiresAt: z.string(),
  createdAt: z.string(),
  card: PlayerCardDTOSchema.optional(),
});
export type MarketListing = z.infer<typeof MarketListingSchema>;

export const CreateListingRequestSchema = z.object({
  userCardId: z.string().min(1),
  startPrice: z.number().int().min(100).max(5000000),
  buyNowPrice: z.number().int().min(100).max(5000000),
});
export type CreateListingRequest = z.infer<typeof CreateListingRequestSchema>;
