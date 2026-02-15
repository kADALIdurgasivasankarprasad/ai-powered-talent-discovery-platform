"""Resume routes - parsing and vector search"""

from flask import Blueprint, request, jsonify
from services.resume_parser import parse_resume
from services.vector_store import store_resume as store_resume_vector, search_resumes, get_all_resumes as get_all_resumes_vector, get_stats as get_vector_stats

resume_bp = Blueprint('resume', __name__)


@resume_bp.route('/api/parse-resume', methods=['POST'])
def parse_resume_endpoint():
    if 'file' not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No file selected"}), 400

    try:
        file_bytes = file.read()
        filename = file.filename
        result = parse_resume(file_bytes=file_bytes, filename=filename)

        if result.get("success"):
            try:
                resume_id = store_resume_vector(result)
                result["vector_id"] = resume_id
                print(f"[OK] Resume stored in Qdrant: {result.get('name', 'Unknown')}")
            except Exception as e:
                print(f"[WARNING] Failed to store in Qdrant: {e}")

        return jsonify(result)

    except Exception as e:
        return jsonify({"error": str(e), "success": False}), 500


@resume_bp.route('/api/resumes/search', methods=['POST'])
def search_resumes_endpoint():
    data = request.json
    query = data.get("query", "")
    limit = data.get("limit", 5)

    if not query:
        return jsonify({"error": "Query is required"}), 400

    results = search_resumes(query, limit)
    return jsonify({"results": results, "query": query})


@resume_bp.route('/api/resumes/all', methods=['GET'])
def get_all_stored_resumes():
    limit = request.args.get('limit', 100, type=int)
    resumes = get_all_resumes_vector(limit)
    return jsonify({"resumes": resumes, "count": len(resumes)})


@resume_bp.route('/api/resumes/stats', methods=['GET'])
def get_resume_stats():
    stats = get_vector_stats()
    return jsonify(stats)
