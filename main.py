import os
import sys

from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# DON\'T CHANGE THIS !!!
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from flask import Flask, send_from_directory
from flask_cors import CORS
from flasgger import Swagger
from src.routes.admin import admin_bp
from src.routes.public import public_bp
from src.routes.auth import auth_bp
from src.routes.matches import matches_bp
# from src.routes.betting import betting_bp  # DETACHED: módulo de apostas desativado
from src.routes.admin_matches import admin_matches_bp
from src.routes.payments import payments_bp
from src.routes.webhooks import webhooks_bp
from src.routes.test import test_bp
from src.routes.ranking import ranking_bp
from src.routes.statistics import statistics_bp
from src.routes.challenges import challenges_bp
from src.routes.tournaments import tournaments_bp
from src.routes.admin_tournaments import admin_tournaments_bp
from src.routes.admin_tournament_schedule import admin_tournament_schedule_bp
from src.database import init_db
from src.email_service import init_mail
from src.logger import setup_logger
from src.read_only import refuse_changes


app = Flask(__name__, static_folder='dist')
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY')
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_SECURE'] = os.getenv('FLASK_ENV') != 'development'
app.config['SESSION_COOKIE_HTTPONLY'] = True

# Enable CORS for all routes with credentials support
CORS(app, supports_credentials=True, origins=['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:5001', 'http://127.0.0.1:5001'])

# Initialize logger
logger = setup_logger()
logger.info('Starting LAPEN Agenda application')

# Initialize the database
with app.app_context():
    init_db()
    logger.info('Database initialized')

# Initialize email service
init_mail(app)
logger.info('Email service initialized')

app.before_request(refuse_changes)

# Register blueprints
app.register_blueprint(admin_bp)
app.register_blueprint(public_bp)
app.register_blueprint(auth_bp)
app.register_blueprint(matches_bp)
# app.register_blueprint(betting_bp)  # DETACHED: módulo de apostas desativado
app.register_blueprint(admin_matches_bp)
app.register_blueprint(payments_bp)
app.register_blueprint(webhooks_bp, url_prefix='/api/webhooks')
app.register_blueprint(test_bp)
app.register_blueprint(ranking_bp)
app.register_blueprint(statistics_bp)
app.register_blueprint(challenges_bp)
app.register_blueprint(tournaments_bp)
app.register_blueprint(admin_tournaments_bp)
app.register_blueprint(admin_tournament_schedule_bp)

# Initialize Swagger (after blueprints, before catch-all route)
swagger_config = {
    'headers': [],
    'specs_route': '/api/docs',
    'static_url_path': '/flasgger_static',
    'swagger_ui': True,
    'openapi': '3.0.4',
    'specs': [{
        'endpoint': 'apispec',
        'route': '/api/docs/apispec.json'
    }]
}
Swagger(app, template_file='swagger.yaml', config=swagger_config)

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    if path.startswith("api/"):
        return "Not Found", 404
    if path and os.path.exists(os.path.join('dist', path)):
        return send_from_directory('dist', path)
    return send_from_directory('dist', 'index.html')


# Export app for Vercel
app = app

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=os.getenv('FLASK_ENV') == 'development')


