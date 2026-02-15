"""Matching routes - candidate-job matching"""

from flask import Blueprint, request, jsonify
from config import data_store
from services.matcher import calculate_match, rank_candidates, find_best_jobs

matching_bp = Blueprint('matching', __name__)


@matching_bp.route('/api/match', methods=['POST'])
def match_candidate_job():
    data = request.json
    candidate_id = data.get("candidateId")
    job_id = data.get("jobId")

    candidate = next((c for c in data_store["candidates"] if c["id"] == candidate_id), None)
    job = next((j for j in data_store["jobs"] if j["id"] == job_id), None)

    if not candidate:
        return jsonify({"error": "Candidate not found"}), 404
    if not job:
        return jsonify({"error": "Job not found"}), 404

    result = calculate_match(candidate, job)
    return jsonify(result)


@matching_bp.route('/api/jobs/<int:job_id>/matches', methods=['GET'])
def get_job_matches(job_id):
    job = next((j for j in data_store["jobs"] if j["id"] == job_id), None)
    if not job:
        return jsonify({"error": "Job not found"}), 404

    matches = rank_candidates(data_store["candidates"], job)
    return jsonify(matches)


@matching_bp.route('/api/candidates/<int:candidate_id>/matches', methods=['GET'])
def get_candidate_matches(candidate_id):
    candidate = next((c for c in data_store["candidates"] if c["id"] == candidate_id), None)
    if not candidate:
        return jsonify({"error": "Candidate not found"}), 404

    matches = find_best_jobs(candidate, data_store["jobs"])
    return jsonify(matches)
