"""
app.py

The entry point and startup space for the web app
"""
from flask import Flask, render_template, session, redirect, url_for
from api.api_parent import api_bp
from auth.routes import auth_bp
from database import db, init_database
from sqlalchemy import text
from config import socketio
import engines.sockets 



# formed the Flask app instance
app = Flask(__name__)

# set the secret key for session management
app.config["SECRET_KEY"] = "dev-secret-key"

# initialize sockets for multi-user connections
socketio.init_app(app)

# initialized the database
init_database(app)

# registered the API routes blueprint
app.register_blueprint(api_bp)


# CLI command for checking the MySQL connection
@app.cli.command("check-db")
def check_db():
    # Skip database queries when MySQL is not configured
    if not app.config.get("DATABASE_ENABLED", False):
        print("MySQL database is not configured.")
        return

    result = db.session.execute(
        text("SELECT user_status_count()")
    ).scalar_one()

    print("MySQL user counts:", result)

# navigation endpoints 
@app.route("/")
@app.route("/home")
def home():
    return render_template("home.html")

app.register_blueprint(auth_bp)

# navigation endpoints for notes
@app.route("/notes", methods=["GET"])
def notes():
    return render_template("notes.html")

# navigation endpoints for posting notes
@app.route("/post-notes", methods=["POST"])
def post_notes():
    message = "Posting notes!"
    return render_template("notes.html", message=message)

# navigation endpoints for clock
@app.route("/clock", methods=["GET"])
def clock():
    return render_template("clock.html")

# navigation endpoints for whiteboard
@app.route("/whiteboard", methods=["GET"])
def whiteboard():
    return render_template("whiteboard.html")

# navigation endpoints for world map

@app.route("/world_map")
def world_map():
    return render_template("world_map.html")

# navigation endpoints for projects
@app.route("/projects", methods=["GET"])
def projects():
    return render_template("projects.html")

# navigation endpoints for forum
@app.route("/forum", methods=["GET"])
def forum():
    return render_template("forum.html")

# Run the Flask app locally
if __name__ == "__main__":
    socketio.run(app, host="0.0.0.0", port=5000, debug=True)
