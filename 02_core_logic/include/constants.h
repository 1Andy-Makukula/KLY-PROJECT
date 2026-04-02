/**
 * =============================================================================
 * KithLy Global Protocol - THE FIRST BRICK
 * constants.h - Status Codes
 * =============================================================================
 */

#pragma once

namespace kithly {

/**
 * Transaction Status Codes
 * 
 * 100-199: Initiation Phase
 * 200-299: Payment Phase  
 * 300-399: Fulfillment Phase
 * 400-499: Completion Phase
 * 800-899: Review/Hold Status
 * 900+: Failure/Refund
 */
enum Status {
    INITIATED        = 100,   // Human via Flutter app
    AGENT_INITIATED  = 150,   // AI Agent via UCP
    FUNDS_LOCKED     = 200,   // Stripe webhook confirmed
    SETTLED          = 250,   // Flutterwave account verified
    FULFILLING       = 300,   // Shop notified
    COMPLETED        = 400    // ZRA verified delivery
};

enum class GiftStatus {
    CREATED,
    PAID,
    ASSIGNED,
    PICKUP_EN_ROUTE,
    PICKED_UP,
    DELIVERY_EN_ROUTE,
    DELIVERED,
    CONFIRMED,
    GRATITUDE_SENT,
    COMPLETED,
    DISPUTED,
    RESOLVED
};

inline int status_to_db_code(GiftStatus status) {
    switch (status) {
        case GiftStatus::CREATED:           return 100;
        case GiftStatus::PAID:              return 200;
        case GiftStatus::ASSIGNED:          return 310;
        case GiftStatus::PICKUP_EN_ROUTE:   return 320;
        case GiftStatus::PICKED_UP:         return 330;
        case GiftStatus::DELIVERY_EN_ROUTE: return 340;
        case GiftStatus::DELIVERED:         return 350;
        case GiftStatus::CONFIRMED:         return 360;
        case GiftStatus::GRATITUDE_SENT:    return 370;
        case GiftStatus::COMPLETED:         return 400;
        case GiftStatus::DISPUTED:          return 800;
        case GiftStatus::RESOLVED:          return 810;
        default:                            return 900;
    }
}

} // namespace kithly
