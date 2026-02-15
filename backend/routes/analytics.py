"""Analytics routes - metrics, attrition, and forecasting"""

from flask import Blueprint, request, jsonify
from config import data_store
from services.analytics import predict_attrition, get_attrition_risks, forecast_hiring, get_pipeline_metrics

analytics_bp = Blueprint('analytics', __name__)


@analytics_bp.route('/api/analytics/metrics', methods=['GET'])
def get_metrics():
    metrics = get_pipeline_metrics(data_store["candidates"], data_store["jobs"])
    return jsonify(metrics)


@analytics_bp.route('/api/analytics/attrition', methods=['GET'])
def get_attrition():
    risks = get_attrition_risks(data_store["candidates"])
    return jsonify(risks)


@analytics_bp.route('/api/analytics/attrition/<int:candidate_id>', methods=['GET'])
def get_candidate_attrition(candidate_id):
    candidate = next((c for c in data_store["candidates"] if c["id"] == candidate_id), None)
    if not candidate:
        return jsonify({"error": "Candidate not found"}), 404

    risk = predict_attrition(candidate)
    return jsonify(risk)


@analytics_bp.route('/api/analytics/forecast', methods=['GET'])
def get_forecast():
    periods = request.args.get('periods', 3, type=int)
    forecasts = forecast_hiring(periods)
    return jsonify(forecasts)
