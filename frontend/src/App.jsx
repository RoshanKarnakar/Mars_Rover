
import { useEffect, useState } from "react";

import {
  Activity, Camera, Radio, BatteryFull,
  Navigation, Cpu, Gauge, Wifi,
  ShieldCheck, Mountain, Home, Settings,
  Gamepad2, Bot, Zap, Compass,
  AlertTriangle, ChevronUp, ChevronDown,
  ChevronLeft, ChevronRight, Square,
  Clock, Droplets, Thermometer,
  Maximize, Video, CameraIcon
} from "lucide-react";

import "./App.css";

function App() {

  const [telemetryConnected, setTelemetryConnected] = useState(false);
  const [telemetryData, setTelemetryData] = useState({
    connected: false,
    mode: "IDLE",
    motors: "STOPPED",
    camera: "DISCONNECTED",
    ai_status: "NOT_INITIALIZED",
    sensors: {}
  });

  const [history, setHistory] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  // WebSocket connection
  useEffect(() => {
    let socket;
    let reconnectTimer;
    let active = true;

    function connect() {
      if (!active) return;

      socket = new WebSocket("ws://127.0.0.1:8001/ws/telemetry");

      socket.onopen = () => {
        if (active) setTelemetryConnected(true);
      };

      socket.onmessage = (event) => {
        if (!active) return;

        try {
          const data = JSON.parse(event.data);
          setTelemetryData(data);

          const sensors = data.sensors || {};

          setHistory(previous => [
            ...previous,
            {
              battery: sensors.battery_voltage ?? null,
              current: sensors.motor_current ?? null,
              speed: sensors.speed_mps ?? null,
              time: new Date().toLocaleTimeString()
            }
          ].slice(-20));

        } catch (error) {
          console.error("Telemetry error:", error);
        }
      };

      socket.onclose = () => {
        if (!active) return;
        setTelemetryConnected(false);
        reconnectTimer = setTimeout(connect, 3000);
      };

      socket.onerror = () => socket.close();
    }

    connect();

    return () => {
      active = false;
      clearTimeout(reconnectTimer);
      if (socket) {
        socket.onclose = null;
        socket.close();
      }
    };
  }, []);

  // Clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const sensors = telemetryData.sensors || {};

  const format = (value, unit = "") =>
    value !== null && value !== undefined
      ? `${value}${unit}`
      : "--";

  const roverOnline = telemetryData.connected === true;

  const chartPoints = (key, max) => {
    const valid = history.filter(item => Number.isFinite(item[key]));
    if (valid.length < 2) return "";
    return valid.map((item, index) => {
      const x = (index / (valid.length - 1)) * 300;
      const y = 100 - Math.min(90, Math.max(0, (item[key] / max) * 90));
      return `${x},${y}`;
    }).join(" ");
  };

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <Mountain size={48} strokeWidth={1.6}/>
          <h2>MARS ROVER</h2>
          <span>AI EXPLORATION SYSTEM</span>
        </div>

        <nav>
          <div className="nav-active"><Home/> Mission Control</div>
          <div><Camera/> Camera</div>
          <div><Navigation/> Navigation</div>
          <div><Activity/> Telemetry</div>
          <div><Cpu/> AI Monitoring</div>
          <div><Settings/> Settings</div>
        </nav>

        <div className="rover-identity">
          <div className="rover-symbol">🚙</div>
          <span>Rover ID</span>
          <strong>MR-01</strong>
        </div>

        <div className="system-nominal">
          <span className="green-dot"/>
          {roverOnline ? "Rover Connected" : "Awaiting Rover"}
        </div>

      </aside>

      {/* MAIN */}
      <main className="main-content">

        {/* HEADER */}
        <header className="topbar">

          <div className="heading">
            <span>MARS ROVER</span>
            <h1>Mission Control</h1>
            <p>Autonomous Rover Monitoring & Control Station</p>
          </div>

          <div className="header-right">

            <div className="connection-pill">
              <span className="green-dot" style={{background: telemetryConnected ? "#22C55E" : "#EF4444"}}/>
              {telemetryConnected ? "TELEMETRY ONLINE" : "TELEMETRY OFFLINE"}
            </div>

            <div className="connection-pill">
              <span className="green-dot" style={{background: roverOnline ? "#22C55E" : "#EF4444"}}/>
              {roverOnline ? "ROVER ONLINE" : "ROVER OFFLINE"}
            </div>

            <div className="clock-pill">
              <Clock size={17}/>
              {currentTime.toLocaleString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
              })}
            </div>

          </div>
        </header>

        {/* CAMERA AND CONTROLS */}
        <section className="main-grid">

          {/* CAMERA */}
          <div className="panel camera-panel">

            <div className="panel-title">
              <h3><Camera/> Live Camera Feed</h3>
              <span className={telemetryData.camera === "CONNECTED" ? "status-green" : "status-red"}>
                <span className="green-dot" style={{background: telemetryData.camera === "CONNECTED" ? "#22C55E" : "#EF4444"}}/>
                {telemetryData.camera}
              </span>
            </div>

            <div className="camera-view">
              <div className="camera-overlay">
                <span className="live-tag">● LIVE</span>
                <span>ESP32-CAM / OV2640</span>
              </div>

              <div className="camera-placeholder">
                <Camera size={55}/>
                <h3>Camera Feed Unavailable</h3>
                <p>Connect ESP32-CAM to display live video</p>
              </div>

              <div className="camera-bottom">
                <span>RESOLUTION: --</span>
                <span>FPS: --</span>
              </div>
            </div>

          </div>

          {/* CONTROLS */}
          <div className="panel controls-panel">

            <div className="panel-title">
              <h3><Gamepad2/> Rover Controls</h3>
              <span className={roverOnline ? "status-green" : "status-red"}>
                {roverOnline ? "CONNECTED" : "DISCONNECTED"}
              </span>
            </div>

            <div className="mode-tabs">
              <button className="active-mode" disabled>
                <Gamepad2/> Manual
              </button>
              <button disabled><Bot/> Autonomous</button>
              <button disabled><Cpu/> Hybrid AI</button>
            </div>

            <div className="control-layout">

              <div className="direction-pad">
                <button disabled><ChevronUp/></button>

                <div>
                  <button disabled><ChevronLeft/></button>
                  <button className="stop-button" disabled><Square/></button>
                  <button disabled><ChevronRight/></button>
                </div>

                <button disabled><ChevronDown/></button>
              </div>

              <div className="control-options">

                <div className="option-heading">
                  <Zap/> Speed
                </div>

                <div className="speed-value">-- %</div>

                <input type="range" min="0" max="100" value="0" readOnly/>

                <div className="option-heading">
                  <Video/> Camera
                </div>

                <div className="camera-actions">
                  <button disabled><Video/></button>
                  <button disabled><CameraIcon/></button>
                  <button disabled><Maximize/></button>
                </div>

                <div className="option-heading">
                  <Activity/> Lighting
                  <span className="muted">Unavailable</span>
                </div>

              </div>

            </div>

            <button className="emergency-button" disabled>
              <AlertTriangle/> EMERGENCY STOP
            </button>

            <p className="safety-note">
              Hardware controls locked until rover safety verification.
            </p>

          </div>

        </section>

        {/* LOWER DASHBOARD */}
        <section className="lower-grid">

          {/* SENSOR TELEMETRY */}
          <div className="panel sensor-panel">

            <div className="panel-title">
              <h3><Activity/> Sensor Telemetry</h3>
            </div>

            <div className="sensor-columns">

              <div>

                <Sensor icon={Gauge} label="Front Distance"
                  value={format(sensors.front_distance_cm, " cm")}/>

                <Sensor icon={Gauge} label="Left Distance"
                  value={format(sensors.left_distance_cm, " cm")}/>

                <Sensor icon={Gauge} label="Right Distance"
                  value={format(sensors.right_distance_cm, " cm")}/>

                <Sensor icon={Compass} label="Roll"
                  value={format(sensors.roll, "°")}/>

                <Sensor icon={Compass} label="Pitch"
                  value={format(sensors.pitch, "°")}/>

                <Sensor icon={Compass} label="Yaw"
                  value={format(sensors.yaw, "°")}/>

              </div>

              <div>

                <Sensor icon={BatteryFull} label="Battery Voltage"
                  value={format(sensors.battery_voltage, " V")}/>

                <Sensor icon={Zap} label="Motor Current"
                  value={format(sensors.motor_current, " A")}/>

                <Sensor icon={Gauge} label="Rover Speed"
                  value={format(sensors.speed_mps, " m/s")}/>

                <Sensor icon={Droplets} label="Soil Moisture"
                  value={format(sensors.soil_moisture, " %")}/>

                <Sensor icon={Radio} label="Motor Status"
                  value={telemetryData.motors}/>

              </div>

            </div>
          </div>

          {/* AI INTELLIGENCE */}
          <div className="panel ai-panel">

            <div className="panel-title">
              <h3><Cpu/> AI Intelligence</h3>
              <span className="status-yellow">
                {telemetryData.ai_status}
              </span>
            </div>

            <div className="ai-content">

              <div className="terrain-placeholder">
                <Mountain size={45}/>
                <span>Terrain image pending</span>
              </div>

              <div className="ai-details">

                <Sensor icon={Mountain}
                  label="Terrain Classification"
                  value="Unknown"/>

                <Sensor icon={ShieldCheck}
                  label="Obstacle Detection"
                  value="Standby"/>

                <Sensor icon={Navigation}
                  label="Navigation Decision"
                  value="None"/>

                <Sensor icon={Camera}
                  label="Camera Status"
                  value={telemetryData.camera}/>

              </div>

            </div>

          </div>

          {/* LIVE GRAPH */}
          <div className="panel graph-panel">

            <div className="panel-title">
              <h3><Activity/> Rover Telemetry (Live)</h3>
            </div>

            <div className="chart-legend">
              <span className="battery-color">● Battery (V)</span>
              <span className="current-color">● Current (A)</span>
              <span className="speed-color">● Speed (m/s)</span>
            </div>

            <div className="chart-area">
              <svg viewBox="0 0 320 115" preserveAspectRatio="none">
                {[0, 25, 50, 75, 100].map(y => (
                  <line key={y} x1="10" y1={y + 5} x2="310" y2={y + 5} className="chart-grid"/>
                ))}

                <polyline points={chartPoints("battery", 15)}
                  className="chart-line battery-line"/>

                <polyline points={chartPoints("current", 5)}
                  className="chart-line current-line"/>

                <polyline points={chartPoints("speed", 2)}
                  className="chart-line speed-line"/>
              </svg>
            </div>

            <div className="chart-caption">
              <span>Live samples</span>
              <span>{history.length} readings</span>
            </div>

          </div>

        </section>

        {/* FOOTER */}
        <footer className="footer">

          <span>MARS ROVER AI SYSTEM | DEVELOPMENT BUILD 0.3</span>

          <div>
            <span><i className="green-dot"/> Backend {telemetryConnected ? "Online" : "Offline"}</span>
            <span><i className="green-dot" style={{background: telemetryConnected ? "#22C55E" : "#94A3B8"}}/> Sensors {telemetryConnected ? "Link Active" : "Waiting"}</span>
            <span><i className="green-dot" style={{background: telemetryData.camera === "CONNECTED" ? "#22C55E" : "#EF4444"}}/> Camera {telemetryData.camera}</span>
            <span><i className="green-dot" style={{background: telemetryData.ai_status === "INITIALIZED" ? "#22C55E" : "#F59E0B"}}/> AI {telemetryData.ai_status}</span>
          </div>

        </footer>

      </main>
    </div>
  );
}

function Sensor({ icon: Icon, label, value }) {
  return (
    <div className="sensor-row">
      <span><Icon size={17}/> {label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default App;
