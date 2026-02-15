"""Chat routes - AI chatbot powered by Google Gemini with general Q&A + resume reading"""

from flask import Blueprint, request, jsonify
from datetime import datetime
from config import data_store
from services.chatbot import chat, set_context, clear_history, get_status

chat_bp = Blueprint('chat', __name__)


@chat_bp.route('/api/chat', methods=['POST'])
def chat_endpoint():
    """Process chat message - answers any question + reads resumes"""
    data = request.json
    message = data.get("message", "")

    if not message:
        return jsonify({"error": "No message provided"}), 400

    # Set context with current data
    set_context(candidates=data_store["candidates"], jobs=data_store["jobs"])

    # Get AI response
    response = chat(message)
    status = get_status()

    return jsonify({
        "response": response,
        "timestamp": datetime.now().isoformat(),
        "ai_powered": status.get("gemini_available", False),
        "model": status.get("model", "gemini-1.5-flash")
    })


@chat_bp.route('/api/chat/clear', methods=['POST'])
def clear_chat():
    """Clear conversation history"""
    clear_history()
    return jsonify({"success": True})


@chat_bp.route('/api/chat/status', methods=['GET'])
def chat_status():
    """Get chatbot status and capabilities"""
    status = get_status()
    return jsonify({
        "status": "ready",
        "capabilities": {
            "general_qa": True,
            "resume_reading": status.get("vector_store_available", False),
            "ai_powered": status.get("gemini_available", False),
            "model": status.get("model", "gemini-1.5-flash"),
            "conversation_history": status.get("conversation_length", 0)
        },
        "timestamp": datetime.now().isoformat()
    })
