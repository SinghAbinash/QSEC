# QSEC Simulator — BB84 QKD

This project is a small web app demonstrating the BB84 quantum key distribution protocol. It includes:

- Frontend: React (Vite) + Tailwind CSS UI
- A simple FastAPI backend stub to optionally integrate with IBM Quantum (Qiskit)

What this delivers
- Local BB84 simulation implemented in-browser (no quantum hardware required).
- A toggle to "Use IBM Quantum (Qiskit) backend" — this calls `/api/run_ibm` on the backend. The backend will attempt to use Qiskit if installed and IBM credentials are configured; otherwise it will return a simulated BB84 run. This gives you a clear integration point for adding real Qiskit jobs.

Quick setup (Windows PowerShell)

1. Frontend

```powershell
# from project root
npm install
npm run dev
```

Open http://localhost:5173 (Vite dev) in your browser.

2. Backend (optional)

Ensure you have Python 3.10+ and a virtualenv:

```powershell
python -m venv .venv; .\.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
# run backend
python -m uvicorn backend.main:app --reload --port 8000
```

The frontend will call `http://localhost:8000/api/run_ibm` by default when the IBM toggle is enabled.

3. Real IBM integration (optional)

To run on IBM Quantum you will need:
- The Qiskit and qiskit-ibm-runtime packages installed in the backend environment.
- An IBM Quantum API key and URL. Set environment variables `IBMQ_API_KEY` (or `IBM_QUANTUM_API_KEY`) and `IBMQ_API_URL` (or `IBM_QUANTUM_URL`).

The provided backend contains a placeholder showing where Qiskit calls would go. A production-quality integration requires careful circuit construction and job orchestration; treat that as a next step.

Notes and next steps
- This scaffold focuses on a clear, run-able local simulator and a safe IBM integration stub. If you want, I can implement the full Qiskit circuit generation and job submission flow (will require Qiskit installed and IBM credentials).
- I can also add tests, prettier formatting, and CI workflow next.

Enjoy! — QSEC Simulator
