from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os

app = FastAPI()

# Allow the Vite dev server (and other origins) to call this backend during development.
# Update or restrict origins for production as appropriate.
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

class RunRequest(BaseModel):
    n: int = 64

@app.post('/api/run_ibm')
async def run_ibm(req: RunRequest):
    """
    Attempt to use Qiskit (if installed and IBM credentials configured).
    If qiskit or IBM credentials are not available, return a simulated BB84 result.
    """
    n = req.n

    try:
        # qiskit is optional; do not fail if not installed
        from qiskit import QuantumCircuit, Aer, execute
        from qiskit_ibm_runtime import QiskitRuntimeService, Sampler
        # attempt to get IBM credentials from environment variables
        api_key = os.getenv('IBMQ_API_KEY') or os.getenv('IBM_QUANTUM_API_KEY')
        api_url = os.getenv('IBMQ_API_URL') or os.getenv('IBM_QUANTUM_URL')

        if api_key and api_url:
            # attempt to run using qiskit runtime (user must configure account & provider)
            # This is a minimal example and may need adaptation to your IBM account.
            service = QiskitRuntimeService(channel="ibm_quantum", token=api_key, url=api_url)
            sampler = Sampler(service=service)
            # For simplicity: implement a classical fallback because full BB84 on backend requires circuit orchestration per qubit.
            return {
                "n": n,
                "message": "Qiskit available, but this endpoint currently returns a simulated BB84 run. Configure a custom implementation to use real devices.",
                **simulate_bb84(n)
            }
        else:
            return {"n": n, "message": "Qiskit available but IBM credentials not configured. Returning simulated result.", **simulate_bb84(n)}

    except Exception as e:
        # Qiskit isn't installed or another error occurred -> return simulated run
        return {"n": n, "message": f"Qiskit not available or failed: {str(e)}. Returning simulated result.", **simulate_bb84(n)}


# ---------- Simulation helper (same logic used in frontend) ----------

def simulate_bb84(n):
    import random
    alice_bits = [0 if random.random()<0.5 else 1 for _ in range(n)]
    alice_bases = [0 if random.random()<0.5 else 1 for _ in range(n)]
    bob_bases = [0 if random.random()<0.5 else 1 for _ in range(n)]
    bob_results = []
    for i in range(n):
        if alice_bases[i]==bob_bases[i]:
            bob_results.append(alice_bits[i])
        else:
            bob_results.append(0 if random.random()<0.5 else 1)
    sifted_indices = [i for i in range(n) if alice_bases[i]==bob_bases[i]]
    alice_sifted = [alice_bits[i] for i in sifted_indices]
    bob_sifted = [bob_results[i] for i in sifted_indices]
    sample_size = max(1, len(alice_sifted)//4)
    import random
    sample_indices = random.sample(range(len(alice_sifted)), sample_size) if len(alice_sifted)>0 else []
    mismatches = 0
    sample = []
    for k in sample_indices:
        a = alice_sifted[k]
        b = bob_sifted[k]
        if a!=b:
            mismatches+=1
        sample.append({"index":k, "alice":a, "bob":b})
    error_rate = (mismatches/sample_size) if sample_size>0 else 0
    sampled_set = set(sample_indices)
    final_alice = [alice_sifted[i] for i in range(len(alice_sifted)) if i not in sampled_set]
    final_bob = [bob_sifted[i] for i in range(len(bob_sifted)) if i not in sampled_set]

    return {
        "aliceBits": alice_bits,
        "aliceBases": alice_bases,
        "bobBases": bob_bases,
        "bobResults": bob_results,
        "siftedIndices": sifted_indices,
        "aliceSifted": alice_sifted,
        "bobSifted": bob_sifted,
        "sample": sample,
        "errorRate": error_rate,
        "finalAlice": final_alice,
        "finalBob": final_bob
    }
