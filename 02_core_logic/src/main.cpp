/**
 * =============================================================================
 * KithLy Global Protocol - LAYER 2: THE BRAIN (C++17)
 * main.cpp - Event-driven Worker Node (Redis Queue Drainer)
 * =============================================================================
 */

#include "../include/constants.h"
#include "../include/structs.h"
#include "../include/db_connector.h"
#include "../include/orchestrator.h"

#include <sw/redis++/redis++.h>
#include <nlohmann/json.hpp>
#include <iostream>
#include <memory>
#include <string>
#include <csignal>
#include <atomic>
#include <chrono>
#include <thread>
#include <optional>

using json = nlohmann::json;

namespace kithly {

// Global shutdown flag
std::atomic<bool> g_shutdown{false};

void signal_handler(int signal) {
    std::cout << "\n[KITHLY] Received signal " << signal << ", initiating graceful shutdown..." << std::endl;
    g_shutdown = true;
}

/**
 * The KithLy Core Worker
 * High-performance event-driven engine for draining Redis ingestion queues
 */
class KithLyWorker {
public:
    KithLyWorker(const db::DbConfig& db_config) {
        // Initialize connection pool
        pool_ = std::make_shared<db::ConnectionPool>(db_config);
        
        // Initialize repositories
        gift_repo_ = std::make_shared<db::GiftRepository>(pool_);
        shop_repo_ = std::make_shared<db::ShopRepository>(pool_);
        evidence_repo_ = std::make_shared<db::EvidenceRepository>(pool_);
        
        std::cout << "[KITHLY] Worker initialized with " << db_config.pool_size << " DB connections" << std::endl;
    }

    void run() {
        // Resolve Redis host via env (Docker internal DNS) or fallback to localhost
        const char* redis_host_env = std::getenv("KITHLY_REDIS_HOST");
        const char* redis_port_env = std::getenv("KITHLY_REDIS_PORT");
        std::string redis_host = redis_host_env ? redis_host_env : "127.0.0.1";
        int redis_port         = redis_port_env  ? std::stoi(redis_port_env)  : 6379;
        std::string redis_url  = "tcp://" + redis_host + ":" + std::to_string(redis_port);

        std::cout << "[KITHLY] ============================================" << std::endl;
        std::cout << "[KITHLY]    KithLy Global Protocol - C++ Worker Node" << std::endl;
        std::cout << "[KITHLY] ============================================" << std::endl;
        std::cout << "[KITHLY] Connecting to Redis at " << redis_url          << std::endl;
        std::cout << "[KITHLY] Queue: kithly_escrow_queue"                     << std::endl;
        std::cout << "[KITHLY] ============================================" << std::endl;
        
        // Initialize Redis Client
        auto redis = sw::redis::Redis(redis_url);

        // Event-driven Drain Loop
        while (!g_shutdown) {
            try {
                // BLPOP: thread sleeps at zero CPU until Python drops a payload
                auto result = redis.brpop("kithly_escrow_queue", 0);
                
                if (result) {
                    const std::string& raw_payload = result->second;
                    
                    std::cout << "\n[CORE] Escrow Intent Received" << std::endl;
                    std::cout << "Raw Payload: " << raw_payload << std::endl;
                    
                    try {
                        // Parse the Event Intent (strictly read-only — no entity mutation here)
                        json intent = json::parse(raw_payload);

                        std::string txn_id = intent.at("transaction_id").get<std::string>();
                        double      amount = intent.at("amount").get<double>();
                        std::string shop_id = intent.at("shop_id").get<std::string>();

                        std::cout << "[PROCESS] Escrow Lock Initiated for TXN: " << txn_id
                                  << " | K" << amount << " | Shop: " << shop_id << std::endl;

                        // Handoff to the State Machine (entity mutation lives here)
                        // kithly::orchestrator::process_intent(txn_id, amount, shop_id);

                    } catch (const json::parse_error& e) {
                        std::cerr << "[ERROR] Malformed IPC Payload: " << e.what() << std::endl;
                    } catch (const json::out_of_range& e) {
                        std::cerr << "[ERROR] Missing required field in payload: " << e.what() << std::endl;
                    }
                }

            } catch (const sw::redis::TimeoutError& e) {
                // Ignore timeout and continue if we had a non-zero timeout
                continue;
            } catch (const sw::redis::Error& e) {
                // Handle Redis disconnections/errors gracefully
                std::cerr << "[KITHLY ERROR] Redis exception: " << e.what() << std::endl;
                std::cerr << "Attempting to reconnect in 3 seconds..." << std::endl;
                std::this_thread::sleep_for(std::chrono::seconds(3));
                
                // Re-initialize Redis client on disconnect
                try {
                    redis = sw::redis::Redis(redis_url);
                } catch (const std::exception& reconnect_e) {
                    std::cerr << "[KITHLY ERROR] Reconnect failed: " << reconnect_e.what() << std::endl;
                }
            } catch (const std::exception& e) {
                // Catch standard exceptions to prevent full crash
                std::cerr << "[KITHLY FATAL] Worker exception: " << e.what() << std::endl;
                std::this_thread::sleep_for(std::chrono::seconds(1));
            }
        }
        
        std::cout << "[KITHLY] Shutdown complete." << std::endl;
    }

private:
    std::shared_ptr<db::ConnectionPool> pool_;
    std::shared_ptr<db::GiftRepository> gift_repo_;
    std::shared_ptr<db::ShopRepository> shop_repo_;
    std::shared_ptr<db::EvidenceRepository> evidence_repo_;
};

} // namespace kithly

int main(int argc, char* argv[]) {
    std::cout << "KithLy Global Protocol - Core Engine v1.0.0" << std::endl;
    std::cout << "Built with C++17 for maximum performance" << std::endl;
    std::cout << std::endl;
    
    // Setup signal handlers
    std::signal(SIGINT, kithly::signal_handler);
    std::signal(SIGTERM, kithly::signal_handler);
    
    // Parse configuration (from env or args)
    kithly::db::DbConfig db_config;
    db_config.host = std::getenv("KITHLY_DB_HOST") ? std::getenv("KITHLY_DB_HOST") : "localhost";
    db_config.port = std::getenv("KITHLY_DB_PORT") ? std::stoi(std::getenv("KITHLY_DB_PORT")) : 5432;
    db_config.database = std::getenv("KITHLY_DB_NAME") ? std::getenv("KITHLY_DB_NAME") : "kithly";
    db_config.user = std::getenv("KITHLY_DB_USER") ? std::getenv("KITHLY_DB_USER") : "kithly_app";
    db_config.password = std::getenv("KITHLY_DB_PASSWORD") ? std::getenv("KITHLY_DB_PASSWORD") : "";
    db_config.pool_size = std::getenv("KITHLY_DB_POOL_SIZE") ? std::stoi(std::getenv("KITHLY_DB_POOL_SIZE")) : 10;
    
    try {
        kithly::KithLyWorker worker(db_config);
        worker.run();
    } catch (const std::exception& e) {
        std::cerr << "[FATAL] " << e.what() << std::endl;
        return 1;
    }
    
    return 0;
}
