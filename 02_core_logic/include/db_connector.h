#pragma once
#include "structs.h"
#include <memory>
#include <vector>
#include <iostream>

namespace kithly {
namespace db {

struct DbConfig {
    std::string host, database, user, password;
    int port, pool_size;
};

class ConnectionPool {
public:
    ConnectionPool(const DbConfig& config) { (void)config; }
};

class ShopRepository {
public:
    ShopRepository(std::shared_ptr<ConnectionPool>) {}
    Result<std::vector<NearbyShop>> find_nearby(const GeoPoint&, double, int) { return Result<std::vector<NearbyShop>>::ok({}); }
    Result<std::vector<NearbyShop>> find_nearby_with_product(const GeoPoint&, const UUID&, const UUID&, double) { return Result<std::vector<NearbyShop>>::ok({}); }
};

class GiftRepository {
public:
    GiftRepository(std::shared_ptr<ConnectionPool>) {}
    Result<GiftTransaction> find_by_id(const UUID&) { return Result<GiftTransaction>::ok(GiftTransaction{}); }
    Result<GiftTransaction> find_by_idempotency_key(const UUID&) { return Result<GiftTransaction>::ok(GiftTransaction{}); }
    Result<GiftTransaction> update_status(const UUID&, int, int) { return Result<GiftTransaction>::ok(GiftTransaction{}); }
    Result<bool> assign_rider(const UUID&, const UUID&) { return Result<bool>::ok(true); }
};

class EvidenceRepository {
public:
    EvidenceRepository(std::shared_ptr<ConnectionPool>) {}
};

} // namespace db
} // namespace kithly
