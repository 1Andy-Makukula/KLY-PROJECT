#pragma once

#include <chrono>
#include <ctime>
#include <nlohmann/json.hpp>
#include <optional>
#include <shared_mutex>
#include <string>
#include <vector>

using UUID = std::string;

namespace config {
constexpr double DEFAULT_RADIUS_KM = 5.0;
constexpr int IDEMPOTENCY_WINDOW_HOURS = 24;
} // namespace config

namespace kithly {

// 1. Core Enums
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

// 2. Universal Return Wrapper
template <typename T> struct Result {
  bool success;
  std::optional<T> value;
  std::optional<std::string> error;

  static Result<T> ok(T val) {
    return {true, std::make_optional(std::move(val)), std::nullopt};
  }
  static Result<T> fail(std::string err) {
    return {false, std::nullopt, std::make_optional(std::move(err))};
  }
};

// 3. Routing
struct GeoPoint {
  double latitude;
  double longitude;
  double distance_km(const GeoPoint &other) const;
};

// 4. Full Business Entities (Preserved)
struct Shop {
  UUID shop_id;
  std::string name;
  std::string address;
  std::string city;
  double latitude;
  double longitude;
  bool is_active;
  std::time_t created_at;
};

struct Product {
  std::string sku_id;
  UUID shop_id;
  std::string name;
  double price_zmw;
  int stock_level;
  std::time_t last_updated;
};

struct Evidence {
  UUID proof_id;
  UUID tx_id;
  std::string proof_type;
  std::string file_url;
  int file_size;
  std::string mime_type;
  std::string receipt_hash;
  std::time_t captured_at;
  double latitude;
  double longitude;
  std::string device_info;
  UUID uploaded_by;
  std::time_t created_at;
};

struct GiftTransaction {
  UUID tx_id;
  UUID idempotency_key;
  GiftStatus status;
  int version;
  UUID rider_id;
  std::chrono::system_clock::time_point paid_at, assigned_at, picked_up_at,
      delivered_at, confirmed_at, completed_at;
};

// 5. Compound Structs
struct NearbyShop {
  Shop shop;
  double distance_km;
  double confidence_score;
};

// 6. Redis Ingestion Payload
struct GiftPayload {
  std::string tx_id;
  std::string idempotency_key;
  std::string receiver_phone;
  std::string shop_id;
  std::string product_id;
  int quantity;
};

NLOHMANN_DEFINE_TYPE_NON_INTRUSIVE(GiftPayload, tx_id, idempotency_key,
                                   receiver_phone, shop_id, product_id,
                                   quantity)

// 7. Forward Declarations for Object-Oriented DB layer
namespace db {
class ShopRepository;
class GiftRepository;
class EvidenceRepository;
} // namespace db

} // namespace kithly