"""Candidate routes - CRUD operations for candidates"""

from flask import Blueprint, request, jsonify
from datetime import datetime
from config import data_store
from services.chatbot import set_context

candidates_bp = Blueprint('candidates', __name__)


@candidates_bp.route('/api/candidates', methods=['GET'])
def get_candidates():
    return jsonify(data_store["candidates"])


@candidates_bp.route('/api/candidates', methods=['POST'])
def create_candidate():
    candidate_data = request.json
    candidate = {
        "id": max([c["id"] for c in data_store["candidates"]], default=0) + 1,
        "status": "New",
        "createdAt": datetime.now().isoformat() + "Z",
        **candidate_data
    }
    data_store["candidates"].append(candidate)
    set_context(candidates=data_store["candidates"], jobs=data_store["jobs"])
    return jsonify(candidate), 201


@candidates_bp.route('/api/candidates/<int:candidate_id>', methods=['PUT'])
def update_candidate(candidate_id):
    candidate_data = request.json
    for i, candidate in enumerate(data_store["candidates"]):
        if candidate["id"] == candidate_id:
            data_store["candidates"][i] = {**candidate, **candidate_data}
            return jsonify(data_store["candidates"][i])
    return jsonify({"error": "Candidate not found"}), 404


@candidates_bp.route('/api/candidates/<int:candidate_id>', methods=['DELETE'])
def delete_candidate(candidate_id):
    for i, candidate in enumerate(data_store["candidates"]):
        if candidate["id"] == candidate_id:
            del data_store["candidates"][i]
            return jsonify({"success": True})
    return jsonify({"error": "Candidate not found"}), 404
