
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timezone
from typing import Any
import asyncio

app = FastAPI(
    title="Mars Rover AI Backend",
    description="Rover Telemetry Communication System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Initial rover telemetry
latest_telemetry = {
    "connected": False,
    "mode": "IDLE",
    "motors": "STOPPED",
    "camera": "DISCONNECTED",
    "ai_status": "NOT_INITIALIZED",
    "sensors": {
        "front_distance_cm": None,
        "left_distance_cm": None,
        "right_distance_cm": None,
        "battery_voltage": None,
        "motor_current": None,
        "speed_mps": None,
        "roll": None,
        "pitch": None,
        "yaw": None,
        "soil_moisture": None
    },
    "timestamp": datetime.now(timezone.utc).isoformat()
}


@app.get("/")
def home():
    return {
        "project": "Mars Rover AI",
        "status": "Backend Running",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


@app.get("/api/system/health")
def system_health():
    return {
        "backend": "ONLINE",
        "project": "Mars Rover AI",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


@app.get("/api/rover/status")
def rover_status():
    return latest_telemetry


# Receive telemetry from ESP32 or test simulator
@app.post("/api/telemetry")
async def receive_telemetry(data: dict[str, Any]):

    global latest_telemetry

    latest_telemetry = {
        **latest_telemetry,
        **data,
        "sensors": {
            **latest_telemetry["sensors"],
            **data.get("sensors", {})
        },
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

    print("Telemetry received:", latest_telemetry)

    return {
        "success": True,
        "message": "Telemetry received successfully"
    }


# WebSocket sends latest telemetry to React
@app.websocket("/ws/telemetry")
async def telemetry(websocket: WebSocket):

    await websocket.accept()

    print("Dashboard connected")

    try:
        while True:

            await websocket.send_json(latest_telemetry)

            await asyncio.sleep(1)

    except WebSocketDisconnect:
        print("Dashboard disconnected")

    except Exception as error:
        print("WebSocket error:", error)
