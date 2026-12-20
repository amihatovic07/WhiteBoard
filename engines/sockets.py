from config import socketio 
from flask_socketio import join_room


@socketio.on("connect")
def handle_connect():
    print("A user connected")