"""
Routes package - API endpoint blueprints
"""

from routes.jobs import jobs_bp
from routes.candidates import candidates_bp
from routes.resume import resume_bp
from routes.matching import matching_bp
from routes.analytics import analytics_bp
from routes.bias import bias_bp
from routes.chat import chat_bp

all_blueprints = [
    jobs_bp,
    candidates_bp,
    resume_bp,
    matching_bp,
    analytics_bp,
    bias_bp,
    chat_bp,
]
