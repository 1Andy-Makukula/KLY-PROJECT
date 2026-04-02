# KithLy Migration Topology Map

## 1. The Backend Reality (Python FastAPI)
The following endpoints define the real Python/C++ logic the frontend must connect to, found within `03_gateway/api/`:

*   **Ingestion:** 
    *   **File:** `03_gateway/api/gifts.py`
    *   **Route:** `POST /` (Mounted as `/api/gifts/` in `app.py`)
    *   **Expected JSON Body (Pydantic Schema):** `GiftCreate` (Requires `receiver_phone`, `receiver_name`, `shop_id`, `product_id`, `quantity`, `message`, `is_surprise`, `idempotency_key`)
*   **Tracking:** 
    *   **File:** `03_gateway/api/verification.py`
    *   **Route:** `GET /tx/{tx_ref}/status` 
    *   **Expected Params:** Path parameter `tx_ref` (No JSON body expected)
*   **Merchant Feed:**
    *   **File:** `03_gateway/api/shop_dashboard.py`
    *   **Route:** `GET /{shop_id}/pending-orders`
    *   **Expected Params:** Path parameter `shop_id` returning `List[PendingOrderItem]` (filtering transactions by `ESCROW_LOCKED` status)
*   **Escrow Unlock:** 
    *   **File:** `03_gateway/api/verification.py`
    *   **Route:** `POST /redeem` 
    *   **Expected JSON Body (Pydantic Schema):** `EscrowRedeemRequest` (Requires `tx_ref`, `handshake_code`)

## 2. The Frontend Mocks (React Services)
The following files in the React codebase (`project-alpha/src/services/`) currently simulate backend execution and local data persistence. These imports will need to be replaced with real API calls:

*   **Mock Database:** `src/services/mockDatabase.ts` (Utilizes browser `localStorage` to simulate the PostgreSQL schema via the `db` object).
*   **Payment Simulator:** `src/services/paymentSimulator.ts` (Provides `paymentSimulator.simulateSuccess()` with `setTimeout` delays to mock the checkout transaction response).
*   **Shop/Data Stubs:** `src/services/shopService.ts`, `src/services/authService.ts`, and `src/services/enhancedShopData.ts` (Provides hardcoded `mockShops`, `mockProducts`, and simulated users).

## 3. The 4 Core Touchpoints (React Pages & Components)
These specific functional components in `project-alpha/src/pages/` orchestrate the critical state flows:

*   **Touchpoint 1 (Trigger):** 
    *   **Component:** `CheckoutPage` in `CheckoutPage.tsx`
    *   **Trigger Action:** The "Pay" button inside the `handleSubmit` form submission.
    *   **Current Mock Interaction:** Determines `isSimulationMode` and directly delegates to `onCheckout` via setTimeout, or opens the Flutterwave modal instance.
*   **Touchpoint 2 (Tracking):**
    *   **Component:** `OrderSuccessPage` in `OrderSuccessPage.tsx`
    *   **State Variables:** Orchestrated by the state variable `qrMode: Record<string, boolean>` to toggle visual representations between the QR SVG and the text collection code based on the new orders prop.
*   **Touchpoint 3 (Merchant Feed):**
    *   **Component:** `ShopPortal` in `ShopPortal.tsx`
    *   **Render Logic:** Consumes the `orders` prop locally, filtering and iterating over `orders.filter(o => o.status === 'pending')` or `o.status === 'ready'` to render order cards.
*   **Touchpoint 4 (Vault Release):**
    *   **Component:** `ShopPortal` in `ShopPortal.tsx`
    *   **Trigger Action:** Managed by `onMarkAsCollected(orderId, method)` calls explicitly linked to the UI confirmation modals handling the manual escow entry or dummy scan sequence.
