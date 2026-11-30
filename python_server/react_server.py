"""
╔══════════════════════════════════════════════════════════════════════════════╗
║                    REACT AGENT SERVER                                         ║
║                    API dla ReAct Agent z Tool Calling                         ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  Port: 5008                                                                  ║
║  Endpointy:                                                                  ║
║  - POST /api/agent/chat     - Główny chat z agentem                          ║
║  - POST /api/agent/think    - Szczegółowa odpowiedź z logiem narzędzi        ║
║  - GET  /api/agent/tools    - Lista dostępnych narzędzi                      ║
║  - GET  /health             - Health check                                   ║
╚══════════════════════════════════════════════════════════════════════════════╝
"""

import sys
import io

# Fix for Windows console encoding
if sys.platform == 'win32':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

from flask import Flask, request, jsonify
from flask_cors import CORS
from react_agent import ReactAgent, TOOLS_DEFINITIONS

app = Flask(__name__)
CORS(app)

# Inicjalizacja agenta
print("\n🧠 Inicjalizuję ReAct Agent...")
agent = ReactAgent(model="llama3.1:8b")


# ═══════════════════════════════════════════════════════════════
# 📊 API ENDPOINTS
# ═══════════════════════════════════════════════════════════════

@app.route('/api/agent/chat', methods=['POST'])
def chat():
    """Prosty chat - zwraca tylko odpowiedź"""
    data = request.get_json()
    message = data.get('message', '')
    
    if not message:
        return jsonify({"error": "Brak wiadomości"}), 400
    
    try:
        answer = agent.chat(message)
        return jsonify({
            "success": True,
            "answer": answer
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/agent/think', methods=['POST'])
def think():
    """Szczegółowa odpowiedź z logiem narzędzi"""
    data = request.get_json()
    message = data.get('message', '')
    
    if not message:
        return jsonify({"error": "Brak wiadomości"}), 400
    
    try:
        result = agent.think(message)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e), "success": False}), 500


@app.route('/api/agent/tools', methods=['GET'])
def get_tools():
    """Lista dostępnych narzędzi"""
    tools = []
    for tool in TOOLS_DEFINITIONS:
        func = tool.get("function", {})
        tools.append({
            "name": func.get("name"),
            "description": func.get("description"),
            "parameters": list(func.get("parameters", {}).get("properties", {}).keys())
        })
    
    return jsonify({
        "count": len(tools),
        "tools": tools
    })


@app.route('/health', methods=['GET'])
def health():
    """Health check"""
    return jsonify({
        'status': 'ok',
        'agent': 'ReactAgent',
        'model': agent.model,
        'tools_count': len(TOOLS_DEFINITIONS),
        'port': 5008
    })


# ═══════════════════════════════════════════════════════════════
# 🚀 URUCHOMIENIE
# ═══════════════════════════════════════════════════════════════

if __name__ == '__main__':
    print()
    print("="*60)
    print("🧠 REACT AGENT SERVER")
    print("="*60)
    print("📍 http://localhost:5008")
    print()
    print("Endpointy:")
    print("  POST /api/agent/chat     - Chat (tylko odpowiedź)")
    print("  POST /api/agent/think    - Think (pełny log)")
    print("  GET  /api/agent/tools    - Lista narzędzi")
    print("  GET  /health             - Health check")
    print("="*60)
    print()
    
    # Start serwera
    app.run(host='0.0.0.0', port=5008, debug=False, use_reloader=False, threaded=True)
