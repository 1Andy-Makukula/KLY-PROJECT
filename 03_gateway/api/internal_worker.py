"""
=============================================================================
KithLy Global Protocol - INTERNAL WORKER
internal_worker.py - Fast Lane for C++ Brain → Python Gateway
=============================================================================

This is the "Fast Lane" endpoint for the C++ core to trigger actions
like Twilio Force Calls without going through the public API.

Also contains the queue-intent bridge: the frontend POSTs gift intents
here, and this endpoint LPUSHes them into the Redis ingestion queue
for the C++ worker (or worker.py) to BRPOP.
"""

import json
import uuid
import os
from datetime import datetime
from typing import Optional

import redis.asyncio as aioredis
from fastapi import APIRouter, Depends, HTTPException, Header
from pydantic import BaseModel, Field

from services.database import get_redis

# Import notification providers
from services.notifications.twilio_sms import TwilioSMSProvider
from services.notifications.interface import NotificationPayload, NotificationType

router = APIRouter(prefix="/internal", tags=["Internal Worker"])

# Internal API key for C++ core authentication
INTERNAL_API_KEY = os.getenv("KITHLY_INTERNAL_KEY", "kithly-internal-secret")

# Canonical Redis queue key — must match worker.py and C++ main.cpp
INGESTION_QUEUE_KEY = "kithly:ingestion:gifts"


class ForceCallRequest(BaseModel):
    tx_id: str
    shop_id: str
    shop_phone: Optional[str] = None
    reason: str = "escalation_305"


class ForceCallResponse(BaseModel):
    success: bool
    tx_id: str
    call_initiated: bool
    message: str
    timestamp: datetime


class RerouteNotification(BaseModel):
    tx_id: str
    old_shop_id: str
    new_shop_id: str
    new_shop_name: str
    distance_km: float


def verify_internal_key(x_internal_key: str = Header(...)):
    """Verify the internal API key from C++ core."""
    if x_internal_key != INTERNAL_API_KEY:
        raise HTTPException(status_code=403, detail="Invalid internal key")
    return True


@router.post("/force-call", response_model=ForceCallResponse)
async def trigger_force_call(
    request: ForceCallRequest,
    _: bool = Header(default=None, alias="X-Internal-Key")
):
    """
    Triggered by C++ orchestrator when status hits 305 (FORCE_CALL_PENDING).
    Initiates a Twilio call to the shop to confirm order status.
    """
    # TODO: Lookup shop phone from database if not provided
    shop_phone = request.shop_phone or "+260971234567"
    
    try:
        # Initialize Twilio provider
        twilio = TwilioSMSProvider()
        
        # Send SMS notification as precursor to call
        payload = NotificationPayload(
            recipient_id=request.shop_id,
            recipient_contact=shop_phone,
            notification_type=NotificationType.STATUS_UPDATE,
            title="KithLy Order Alert",
            body=f"Order {request.tx_id[:8]} requires immediate attention. Please confirm status.",
            tx_id=request.tx_id
        )
        
        result = await twilio.send(payload)
        
        # TODO: Integrate with Twilio Voice API for actual call
        # call = twilio_client.calls.create(...)
        
        return ForceCallResponse(
            success=True,
            tx_id=request.tx_id,
            call_initiated=result.success,
            message=f"Force call triggered for order {request.tx_id}",
            timestamp=datetime.utcnow()
        )
        
    except Exception as e:
        return ForceCallResponse(
            success=False,
            tx_id=request.tx_id,
            call_initiated=False,
            message=str(e),
            timestamp=datetime.utcnow()
        )


@router.post("/reroute-notification")
async def notify_reroute(
    request: RerouteNotification,
    _: bool = Header(default=None, alias="X-Internal-Key")
):
    """
    Triggered by C++ routing engine when status hits 315 (REROUTING).
    Notifies relevant parties about the shop change.
    """
    return {
        "success": True,
        "tx_id": request.tx_id,
        "message": f"Rerouted from {request.old_shop_id[:8]} to {request.new_shop_name}",
        "new_shop_id": request.new_shop_id,
        "distance_km": request.distance_km,
        "timestamp": datetime.utcnow()
    }


# ---------------------------------------------------------------------------
# FIX 1: THE MISSING ENDPOINT — Frontend → Redis Ingestion Queue Bridge
# ---------------------------------------------------------------------------

class QueueIntentRequest(BaseModel):
    """Payload the frontend sends to enqueue a gift intent."""
    item_id: str = Field(..., description="Product/item ID from the catalogue")
    sender_name: str = Field(..., description="Display name of the gift sender")
    phone: str = Field(..., description="Receiver's phone number")
    amount: float = Field(..., gt=0, description="Payment amount in ZMW")


class QueueIntentResponse(BaseModel):
    """Immediate acknowledgment returned to the frontend."""
    success: bool
    tx_id: str
    idempotency_key: str
    message: str
    timestamp: datetime


@router.post("/queue-intent", response_model=QueueIntentResponse, status_code=202)
async def queue_intent(
    request: QueueIntentRequest,
    r: aioredis.Redis = Depends(get_redis),
):
    """
    POST /api/internal/queue-intent

    The bridge between the Next.js frontend and the C++ ingestion queue.
    Accepts a lightweight intent payload, generates tracking IDs, and
    LPUSHes the canonical GiftPayload JSON into Redis.

    The C++ worker (or worker.py) sits on the other side doing BRPOP.
    """
    tx_id = str(uuid.uuid4())
    idempotency_key = str(uuid.uuid4())

    # Build the exact JSON contract the C++ GiftPayload struct expects
    queue_payload = {
        "tx_id": tx_id,
        "idempotency_key": idempotency_key,
        "receiver_phone": request.phone,
        "shop_id": request.item_id,       # maps to catalogue item's shop
        "product_id": request.item_id,     # the item being gifted
        "quantity": 1,
    }

    await r.lpush(INGESTION_QUEUE_KEY, json.dumps(queue_payload))

    return QueueIntentResponse(
        success=True,
        tx_id=tx_id,
        idempotency_key=idempotency_key,
        message=f"Intent queued for processing → {INGESTION_QUEUE_KEY}",
        timestamp=datetime.utcnow(),
    )


# ---------------------------------------------------------------------------
# HEALTH CHECK
# ---------------------------------------------------------------------------

@router.get("/health")
async def internal_health():
    """Health check for internal worker."""
    return {"status": "ok", "service": "internal_worker", "timestamp": datetime.utcnow()}
