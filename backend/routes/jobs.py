"""Job routes - CRUD operations for jobs"""

from flask import Blueprint, request, jsonify
from datetime import datetime
from config import data_store
from services.bias_checker import check_bias

jobs_bp = Blueprint('jobs', __name__)


@jobs_bp.route('/api/jobs', methods=['GET'])
def get_jobs():
    return jsonify(data_store["jobs"])


@jobs_bp.route('/api/jobs', methods=['POST'])
def create_job():
    job_data = request.json
    job = {
        "id": max([j["id"] for j in data_store["jobs"]], default=0) + 1,
        "status": "Active",
        "createdAt": datetime.now().isoformat() + "Z",
        **job_data
    }
    data_store["jobs"].append(job)
    return jsonify(job), 201


@jobs_bp.route('/api/jobs/<int:job_id>', methods=['PUT'])
def update_job(job_id):
    job_data = request.json
    for i, job in enumerate(data_store["jobs"]):
        if job["id"] == job_id:
            data_store["jobs"][i] = {**job, **job_data}
            return jsonify(data_store["jobs"][i])
    return jsonify({"error": "Job not found"}), 404


@jobs_bp.route('/api/jobs/<int:job_id>', methods=['DELETE'])
def delete_job(job_id):
    for i, job in enumerate(data_store["jobs"]):
        if job["id"] == job_id:
            del data_store["jobs"][i]
            return jsonify({"success": True})
    return jsonify({"error": "Job not found"}), 404


@jobs_bp.route('/api/jobs/<int:job_id>/check-bias', methods=['GET'])
def check_job_bias(job_id):
    for job in data_store["jobs"]:
        if job["id"] == job_id:
            text = job.get("description", "") + " " + " ".join(job.get("requiredSkills", []))
            result = check_bias(text)
            return jsonify(result)
    return jsonify({"error": "Job not found"}), 404
