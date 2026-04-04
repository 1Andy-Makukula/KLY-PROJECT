#pragma once
#include "structs.h"
#include <map>
#include <string>

namespace kithly {
inline const std::map<GiftStatus, std::string> STATUS_NAMES = {
    {GiftStatus::CREATED, "CREATED"},
    {GiftStatus::PAID, "PAID"},
    {GiftStatus::ASSIGNED, "ASSIGNED"},
    {GiftStatus::PICKUP_EN_ROUTE, "PICKUP_EN_ROUTE"},
    {GiftStatus::PICKED_UP, "PICKED_UP"},
    {GiftStatus::DELIVERY_EN_ROUTE, "DELIVERY_EN_ROUTE"},
    {GiftStatus::DELIVERED, "DELIVERED"},
    {GiftStatus::CONFIRMED, "CONFIRMED"},
    {GiftStatus::GRATITUDE_SENT, "GRATITUDE_SENT"},
    {GiftStatus::COMPLETED, "COMPLETED"},
    {GiftStatus::DISPUTED, "DISPUTED"},
    {GiftStatus::RESOLVED, "RESOLVED"}};

inline int status_to_db_code(GiftStatus status) {
  switch (status) {
  case GiftStatus::CREATED:
    return 100;
  case GiftStatus::PAID:
    return 200;
  case GiftStatus::ASSIGNED:
    return 310;
  case GiftStatus::PICKUP_EN_ROUTE:
    return 320;
  case GiftStatus::PICKED_UP:
    return 330;
  case GiftStatus::DELIVERY_EN_ROUTE:
    return 340;
  case GiftStatus::DELIVERED:
    return 350;
  case GiftStatus::CONFIRMED:
    return 360;
  case GiftStatus::GRATITUDE_SENT:
    return 370;
  case GiftStatus::COMPLETED:
    return 400;
  case GiftStatus::DISPUTED:
    return 800;
  case GiftStatus::RESOLVED:
    return 810;
  default:
    return 900;
  }
}
} // namespace kithly
