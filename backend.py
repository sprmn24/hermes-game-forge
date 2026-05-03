from flask import Flask, request, jsonify, send_file, send_from_directory
import subprocess, os, re

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
GAMES_DIR = os.path.join(BASE_DIR, "games")

os.makedirs(GAMES_DIR, exist_ok=True)

def slugify(text):
    text = text.lower()[:30]
    for tr, en in [('ş','s'),('ç','c'),('ğ','g'),('ü','u'),('ö','o'),('ı','i')]:
        text = text.replace(tr, en)
    text = re.sub(r'[^a-z0-9]+', '-', text).strip('-')
    return text or "oyun"

def call_hermes(prompt, game_name):
    output_path = f"/mnt/d/HermesAgentProject/games/{game_name}.html"
    hermes_prompt = f"""You are an expert HTML5 game developer. Create a complete single-file HTML5 game based on: {prompt}

Requirements:
- Single HTML file, all CSS and JS inline
- Canvas-based 800x600
- Animated background, neon graphics
- Start screen, score system, game over screen  
- All onclick functions MUST be in GLOBAL scope
- No external resources

Save the complete HTML to: {output_path}"""

    result = subprocess.run(
        ["/home/sprmn/.local/bin/hermes", "chat", "-Q", "--yolo", "-q", hermes_prompt],
        capture_output=True, text=True, timeout=600,
        cwd='/mnt/d/HermesAgentProject'
    )
    return os.path.exists(output_path)

@app.route("/")
def index():
    return send_file(os.path.join(BASE_DIR, "index.html"))

@app.route("/style.css")
def serve_css():
    return send_from_directory(BASE_DIR, "style.css")

@app.route("/app.js")
def serve_js():
    return send_from_directory(BASE_DIR, "app.js")

@app.route("/generate", methods=["POST"])
def generate():
    try:
        data = request.get_json()
        prompt = data.get("prompt", "").strip()
        if not prompt:
            return jsonify({"error": "Prompt boş olamaz"}), 400
        game_name = slugify(prompt)
        success = call_hermes(prompt, game_name)
        if success:
            return jsonify({"status": "done", "game_url": f"/games/{game_name}.html", "game_name": game_name})
        else:
            return jsonify({"error": "Oyun üretilemedi"}), 500
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        return jsonify({"error": str(e)}), 500

@app.route("/games")
def list_games():
    games = []
    if os.path.exists(GAMES_DIR):
        for f in sorted(os.listdir(GAMES_DIR), reverse=True):
            if f.endswith(".html"):
                games.append({"name": f.replace(".html","").replace("-"," ").title(), "url": f"/games/{f}"})
    return jsonify({"games": games})

@app.route("/games/<filename>")
def serve_game(filename):
    return send_from_directory(GAMES_DIR, filename)

if __name__ == "__main__":
    print("Hermes Game Forge baslatiliyor...")
    print("http://192.168.112.186:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
