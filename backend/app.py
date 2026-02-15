"""
Flask API Server
Main entry point for the AI Talent Discovery Platform backend
"""

from flask import Flask, jsonify
from flask_cors import CORS
from datetime import datetime

from services.vector_store import init_vector_store
from routes import all_blueprints

app = Flask(__name__)
CORS(app)

# Initialize Qdrant on startup
try:
    init_vector_store()
    print("[OK] Qdrant Vector Store initialized")
except Exception as e:
    print(f"[WARNING] Qdrant init failed: {e}")

# Register all route blueprints
for bp in all_blueprints:
    app.register_blueprint(bp)


@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "version": "1.0.0"
    })


if __name__ == '__main__':
    print("\n" + "=" * 50)
    print("AI Talent Discovery Platform - Backend API")
    print("=" * 50)
    print("\nAvailable endpoints:")
    print("  - POST /api/parse-resume      - Parse uploaded resume")
    print("  - GET  /api/jobs              - Get all jobs")
    print("  - POST /api/jobs              - Create job")
    print("  - GET  /api/candidates        - Get all candidates")
    print("  - POST /api/candidates        - Create candidate")
    print("  - GET  /api/jobs/:id/matches  - Get matches for job")
    print("  - GET  /api/analytics/metrics - Get pipeline metrics")
    print("  - GET  /api/analytics/attrition - Get attrition risks")
    print("  - POST /api/check-bias        - Check text for bias")
    print("  - POST /api/chat              - Chat with AI assistant")
    print("\n" + "=" * 50)
    print("Starting server on http://localhost:5000")
    print("=" * 50 + "\n")

    app.run(host='0.0.0.0', port=5000, debug=True)
