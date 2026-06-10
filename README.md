# ⚡ Project Resilify — Chaos Engineering & Telemetry Engine

Resilify is a full-stack engineering project designed for Chaos Engineering. It simulates infrastructure failures in real-time, allowing developers to test system resiliency by injecting network latency and server crashes directly at the API Gateway layer.

The project features a real-time telemetry dashboard that visualizes system health, failure rates, and log streams using an asynchronous event-driven architecture.

---

## 🏗️ System Architecture
The system follows a high-throughput, decoupled design:
* Gateway Interceptor: A custom Spring Boot filter that intercepts all incoming traffic to enforce fault-injection rules.
* State Engine: Uses Redis (Docker-based) for sub-millisecond configuration updates across the distributed filter layer.
* Telemetry Pipeline: Leverages Server-Sent Events (SSE) to stream real-time logs and metrics from the backend to the UI.
* Concurrency Model: Uses Java’s @Async executors and atomic variables to handle high-frequency traffic simulations.

---

## 🛠️ Technology Stack
* Backend: Java, Spring Boot 3.x, Redis
* Frontend: React.js, Vite
* Infrastructure: Docker, SSE (Server-Sent Events)
* Testing: Custom Chaos Interceptor Filters

---

## 🚀 Getting Started

### Prerequisites
* Docker Desktop, Java 17+, and Node.js 18+

### Setup Instructions
1. Initialize Database:
   Start the Redis container to manage the application state using:
   ```bash 
docker run -d --name resilify-redis -p 6379:6379 redis:latest

2. Backend Setup:
   - Open the project in IntelliJ IDEA.
   - Ensure @EnableAsync is configured.
   - Run ResilifyApplication.java. The backend will initialize on http://localhost:8080.

3. Frontend Setup:
   Navigate to the frontend directory, install dependencies, and launch the dashboard:
   cd resilify-frontend
   npm install
   npm run dev
   Access the telemetry panel at http://localhost:5173.

---

## 🧪 Chaos Simulation Scenarios
* Fault Injection: Dynamically toggle Network Latency (500ms) or Server Crashes (HTTP 500) to observe system behavior.
* Traffic Stress Testing: Trigger automated background traffic loops to verify how the gateway handles high-concurrency spikes.
* Real-time Monitoring: Monitor the System Availability Rate (%) and log streams in the console to validate your resiliency improvements.