# package import section
import os
from pathlib import Path

from dotenv import load_dotenv
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import URL

# database setup section
# Create an SQLAlchemy instance without binding it to Flask yet
db = SQLAlchemy()


# database initialization function
def init_database(app):

    # Load local database configuration if a .env file exists
    folder = Path(__file__).resolve().parent
    load_dotenv(folder / ".env")

    # Required environment variables for MySQL connection
    required = ["DB_USER", "DB_PASS", "DB_HOST", "DB_NAME"]

    missing = [
        key for key in required
        if not os.getenv(key)
    ]

    # Allow Flask to start without MySQL during frontend development
    if missing:
        app.config["DATABASE_ENABLED"] = False

        app.logger.warning(
            "MySQL is not configured. "
            "Database-dependent features are unavailable."
        )

        return False

    # database connection configuration
    app.config["SQLALCHEMY_DATABASE_URI"] = URL.create(
        drivername="mysql+pymysql",
        username=os.environ["DB_USER"],
        password=os.environ["DB_PASS"],
        host=os.environ["DB_HOST"],
        port=int(os.getenv("DB_PORT", "3306")),
        database=os.environ["DB_NAME"],
    )

    # Disable Flask-SQLAlchemy's modification tracking
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    # Bind the SQLAlchemy instance to the Flask application
    db.init_app(app)

    # Mark the database integration as configured
    app.config["DATABASE_ENABLED"] = True

    return True
