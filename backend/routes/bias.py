"""Bias checker routes - detect biased language"""

from flask import Blueprint, request, jsonify
from services.bias_checker import check_bias, get_inclusive_text

bias_bp = Blueprint('bias', __name__)


@bias_bp.route('/api/check-bias', methods=['POST'])
def check_text_bias():
    data = request.json
    text = data.get("text", "")

    if not text:
        return jsonify({"error": "No text provided"}), 400

    result = check_bias(text)
    return jsonify(result)


@bias_bp.route('/api/get-inclusive-text', methods=['POST'])
def get_inclusive():
    data = request.json
    text = data.get("text", "")

    if not text:
        return jsonify({"error": "No text provided"}), 400

    result = get_inclusive_text(text)
    return jsonify({"inclusiveText": result})
