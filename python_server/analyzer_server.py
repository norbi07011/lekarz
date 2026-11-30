"""
╔══════════════════════════════════════════════════════════════════════════════╗
║                    DATABASE ANALYZER SERVER                                   ║
║                    API dla "Konserwatora Bazy Danych"                        ║
╠══════════════════════════════════════════════════════════════════════════════╣
║  Port: 5007                                                                  ║
║  Endpointy:                                                                  ║
║  - GET  /api/analyzer/status        - Status agenta                          ║
║  - GET  /api/analyzer/suggestions   - Lista sugestii do zatwierdzenia       ║
║  - POST /api/analyzer/analyze       - Uruchom analizę teraz                 ║
║  - POST /api/analyzer/approve/{id}  - Zatwierdź sugestię                    ║
║  - POST /api/analyzer/reject/{id}   - Odrzuć sugestię                       ║
║  - POST /api/analyzer/approve-all   - Zatwierdź wszystkie (priority>=X)     ║
║  - POST /api/analyzer/fetch         - Pobierz zatwierdzone                   ║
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
from database_analyzer_agent import DatabaseAnalyzerAgent
import threading

app = Flask(__name__)
CORS(app)

# Inicjalizacja agenta
analyzer = DatabaseAnalyzerAgent()


# ═══════════════════════════════════════════════════════════════
# 📊 API ENDPOINTS
# ═══════════════════════════════════════════════════════════════

@app.route('/api/analyzer/status', methods=['GET'])
def get_status():
    """Status agenta i statystyki"""
    return jsonify(analyzer.get_status())


@app.route('/api/analyzer/suggestions', methods=['GET'])
def get_suggestions():
    """Lista oczekujących sugestii"""
    suggestions = analyzer.get_pending_suggestions()
    return jsonify({
        'count': len(suggestions),
        'suggestions': suggestions
    })


@app.route('/api/analyzer/analyze', methods=['POST'])
def run_analysis():
    """Uruchom analizę bazy danych TERAZ"""
    try:
        # Uruchom synchronicznie (timeout Flask obsłuży)
        result = analyzer.analyze_database()
        return jsonify(result)
    except Exception as e:
        print(f"[ERROR] Analysis failed: {e}")
        return jsonify({"error": str(e), "status": "failed"}), 500


@app.route('/api/analyzer/approve/<suggestion_id>', methods=['POST'])
def approve_suggestion(suggestion_id):
    """Zatwierdź pojedynczą sugestię"""
    result = analyzer.approve_suggestion(suggestion_id)
    return jsonify(result)


@app.route('/api/analyzer/reject/<suggestion_id>', methods=['POST'])
def reject_suggestion(suggestion_id):
    """Odrzuć sugestię"""
    result = analyzer.reject_suggestion(suggestion_id)
    return jsonify(result)


@app.route('/api/analyzer/approve-all', methods=['POST'])
def approve_all():
    """Zatwierdź wszystkie sugestie o wysokim priorytecie"""
    data = request.get_json() or {}
    min_priority = data.get('min_priority', 4)
    
    result = analyzer.approve_all_high_priority(min_priority)
    return jsonify(result)


@app.route('/api/analyzer/fetch', methods=['POST'])
def fetch_approved():
    """Pobierz dane dla zatwierdzonych sugestii"""
    result = analyzer.fetch_approved()
    return jsonify(result)


@app.route('/health', methods=['GET'])
def health():
    """Health check"""
    return jsonify({
        'status': 'ok',
        'agent': 'DatabaseAnalyzerAgent',
        'port': 5007
    })


# ═══════════════════════════════════════════════════════════════
# 🚀 URUCHOMIENIE
# ═══════════════════════════════════════════════════════════════

if __name__ == '__main__':
    print()
    print("="*60)
    print("🔬 DATABASE ANALYZER SERVER")
    print("="*60)
    print("📍 http://localhost:5007")
    print()
    print("Endpointy:")
    print("  GET  /api/analyzer/status        - Status")
    print("  GET  /api/analyzer/suggestions   - Sugestie")
    print("  POST /api/analyzer/analyze       - Uruchom analizę")
    print("  POST /api/analyzer/approve/{id}  - Zatwierdź")
    print("  POST /api/analyzer/reject/{id}   - Odrzuć")
    print("  POST /api/analyzer/approve-all   - Zatwierdź wszystkie")
    print("  POST /api/analyzer/fetch         - Pobierz dane")
    print("="*60)
    
    # Uruchom harmonogram w tle
    analyzer.start_scheduler()
    
    # Start serwera
    app.run(host='0.0.0.0', port=5007, debug=False, use_reloader=False, threaded=True)
